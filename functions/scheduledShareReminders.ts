import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Scheduled function to send share expiry reminders
 * Run this via automation every 6 hours
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Only service role can execute this
    const shares = await base44.asServiceRole.entities.ShareExpiration.filter({
      status: 'active',
      reminder_sent: false
    });

    const now = new Date();
    let remindersSent = 0;

    for (const share of shares) {
      if (!share.expires_at) continue;

      const expiryDate = new Date(share.expires_at);
      const daysUntilExpiry = Math.floor(
        (expiryDate - now) / (1000 * 60 * 60 * 24)
      );

      const reminderDays = share.send_reminder_before_days || 3;

      if (daysUntilExpiry <= reminderDays && daysUntilExpiry >= 0) {
        try {
          // Send email
          await base44.integrations.Core.SendEmail({
            to: share.target_email,
            subject: 'Erinnerung: Dokumentzugriff läuft bald ab',
            body: buildReminderEmail({
              email: share.target_email,
              documentId: share.document_id,
              daysLeft: daysUntilExpiry,
              expiresAt: share.expires_at
            })
          });

          // Update reminder sent status
          await base44.asServiceRole.entities.ShareExpiration.update(share.id, {
            reminder_sent: true,
            reminder_sent_at: new Date().toISOString()
          });

          remindersSent++;
        } catch (e) {
          console.error(`Failed to send reminder for ${share.id}:`, e.message);
        }
      }
    }

    return Response.json({
      success: true,
      remindersSent,
      totalProcessed: shares.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function buildReminderEmail(data) {
  const { email, documentId, daysLeft, expiresAt } = data;

  return `
Hallo,

dein Zugriff auf Dokument ${documentId} läuft in ${daysLeft} Tag(en) ab.

Ablaufdatum: ${new Date(expiresAt).toLocaleDateString('de-DE')}

Der Ersteller kann die Freigabe verlängern, damit du weiterhin Zugriff hast.

---
Dokumentfreigabe System
  `.trim();
}