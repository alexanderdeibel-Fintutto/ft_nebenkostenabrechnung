import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Sends expiry reminders for shares
 * Runs every 6 hours to check and send reminders
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get all active shares with expiry
    const expirations = await base44.asServiceRole.entities.ShareExpiration.filter({
      status: 'active'
    });

    const now = new Date();
    const remindersToSend = expirations.filter(exp => {
      const expDate = new Date(exp.expires_at);
      const daysUntilExpiry = (expDate - now) / (1000 * 60 * 60 * 24);
      const daysBeforeReminder = exp.send_reminder_before_days || 3;

      return (
        daysUntilExpiry <= daysBeforeReminder &&
        daysUntilExpiry > 0 &&
        !exp.reminder_sent
      );
    });

    console.log(`Sending ${remindersToSend.length} expiry reminders`);

    for (const exp of remindersToSend) {
      // Send email
      const daysLeft = Math.ceil(
        (new Date(exp.expires_at) - now) / (1000 * 60 * 60 * 24)
      );

      await base44.integrations.Core.SendEmail({
        to: exp.target_email,
        subject: `Erinnerung: Dokumentzugriff läuft in ${daysLeft} Tagen ab`,
        body: `Der Zugriff auf das Dokument wird in ${daysLeft} Tagen abgelaufen. Kontaktieren Sie den Absender, wenn Sie weiteren Zugriff benötigen.`
      });

      // Mark reminder as sent
      await base44.asServiceRole.entities.ShareExpiration.update(exp.id, {
        reminder_sent: true,
        reminder_sent_at: new Date().toISOString()
      });

      // Log reminder
      await base44.asServiceRole.entities.AuditLog.create({
        event_type: 'share_reminder_sent',
        actor_email: 'system@base44.app',
        actor_role: 'admin',
        resource_type: 'share',
        resource_id: exp.share_id,
        action: 'send_reminder',
        status: 'success',
        metadata: {
          days_until_expiry: daysLeft,
          target_email: exp.target_email
        }
      });
    }

    return Response.json({
      success: true,
      remindersSent: remindersToSend.length
    });
  } catch (error) {
    console.error('Send reminders error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});