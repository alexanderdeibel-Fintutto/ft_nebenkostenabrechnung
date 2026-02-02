import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Prüft das AI-Budget und sendet Warnungen bei Überschreitung
 * 
 * Empfehlung: Als Scheduled Automation täglich laufen lassen
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Admin-Check
    const user = await base44.auth.me();
    if (user?.role !== 'admin') {
      return Response.json({ 
        error: 'Forbidden: Admin access required' 
      }, { status: 403 });
    }

    // Settings laden
    const settings = await base44.asServiceRole.entities.AISettings.list();
    const setting = settings?.[0];
    
    if (!setting) {
      return Response.json({
        success: false,
        error: 'Keine AI-Settings gefunden'
      });
    }

    // Budget prüfen
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const logs = await base44.asServiceRole.entities.AIUsageLog.filter({
      created_date: { $gte: startOfMonth.toISOString() }
    });
    
    const totalCost = logs?.reduce((sum, log) => sum + (log.cost_eur || 0), 0) || 0;
    const budget = setting.monthly_budget_eur || 50;
    const percent = Math.round((totalCost / budget) * 100);
    const warningThreshold = setting.budget_warning_threshold || 80;

    // Warnung senden, wenn Schwelle überschritten
    if (percent >= warningThreshold) {
      const admins = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
      
      for (const admin of admins || []) {
        try {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: admin.email,
            subject: `⚠️ AI-Budget-Warnung: ${percent}% erreicht`,
            body: `
              <h2>AI-Budget-Warnung</h2>
              <p>Das monatliche AI-Budget hat ${percent}% erreicht.</p>
              <ul>
                <li>Aktuell: €${totalCost.toFixed(2)}</li>
                <li>Budget: €${budget.toFixed(2)}</li>
                <li>Verbleibend: €${(budget - totalCost).toFixed(2)}</li>
              </ul>
              <p>Bitte prüfen Sie die AI-Einstellungen unter /AISettings</p>
            `
          });
        } catch (e) {
          console.error(`Failed to send email to ${admin.email}:`, e);
        }
      }

      return Response.json({
        success: true,
        alert_sent: true,
        budget_percent: percent,
        cost: totalCost.toFixed(2),
        budget,
        message: `Budget-Warnung gesendet: ${percent}%`
      });
    }

    return Response.json({
      success: true,
      alert_sent: false,
      budget_percent: percent,
      cost: totalCost.toFixed(2),
      budget,
      message: 'Budget im normalen Bereich'
    });

  } catch (error) {
    console.error('Budget alert error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});