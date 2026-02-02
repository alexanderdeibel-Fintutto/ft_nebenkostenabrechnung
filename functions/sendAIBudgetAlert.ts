import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Sendet E-Mail-Warnungen an Admins bei Budget-Überschreitung
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Nur Service Role kann diese Funktion ausführen
    const settings = await base44.asServiceRole.entities.AISettings.list();
    const setting = settings?.[0];

    if (!setting) {
      return Response.json({ success: false, error: 'Keine Settings' });
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const logs = await base44.asServiceRole.entities.AIUsageLog.filter({
      created_date: { $gte: startOfMonth.toISOString() }
    });

    const totalCost = logs?.reduce((sum, log) => sum + (log.cost_eur || 0), 0) || 0;
    const budget = setting.monthly_budget_eur || 50;
    const percentage = (totalCost / budget) * 100;
    const threshold = setting.budget_warning_threshold || 80;

    if (percentage >= threshold) {
      // Hole alle Admin-User
      const users = await base44.asServiceRole.entities.User.filter({ role: 'admin' });

      for (const admin of users) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: admin.email,
          subject: `⚠️ AI-Budget-Warnung: ${percentage.toFixed(0)}% erreicht`,
          body: `
Hallo ${admin.full_name || 'Admin'},

das AI-Budget für diesen Monat hat ${percentage.toFixed(1)}% erreicht.

Aktuelle Nutzung: €${totalCost.toFixed(2)} von €${budget}
Verbleibendes Budget: €${(budget - totalCost).toFixed(2)}

${percentage >= 100 ? '🚨 Das Budget wurde überschritten! AI-Features wurden automatisch deaktiviert.' : ''}

Bitte überprüfen Sie die AI-Einstellungen unter /AISettings

Beste Grüße,
Ihr FinTuttO System
          `
        });
      }

      return Response.json({
        success: true,
        sent_to: users.length,
        percentage: percentage.toFixed(1)
      });
    }

    return Response.json({
      success: true,
      message: 'Keine Warnung notwendig',
      percentage: percentage.toFixed(1)
    });

  } catch (error) {
    console.error('Alert error:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});