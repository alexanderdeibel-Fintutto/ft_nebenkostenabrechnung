import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Sends email digest with all notifications from the period
 * Respects user digest frequency preferences
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get all users with digest enabled
    const preferences = await base44.asServiceRole.entities.NotificationPreference.filter({
      email_digest_frequency: { $ne: 'off' }
    });

    let digestsSent = 0;

    for (const pref of preferences) {
      // Check if it's time to send digest based on frequency
      if (!shouldSendDigest(pref)) {
        continue;
      }

      // Get recent notifications
      const notifications = await base44.asServiceRole.entities.SystemNotification.filter({
        recipient_email: pref.user_email
      });

      if (notifications.length === 0) {
        continue;
      }

      // Group by document
      const grouped = groupNotifications(notifications);

      // Build HTML
      const html = buildDigestHtml(grouped, pref);

      // Send email
      await base44.integrations.Core.SendEmail({
        to: pref.user_email,
        subject: `📊 Dokumenten-Aktivitätszusammenfassung`,
        body: html
      });

      // Update last sent time
      await base44.asServiceRole.entities.NotificationPreference.update(
        pref.id,
        {
          last_digest_sent_at: new Date().toISOString()
        }
      );

      digestsSent++;
    }

    return Response.json({
      success: true,
      digestsSent
    });
  } catch (error) {
    console.error('Email digest error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function shouldSendDigest(pref) {
  if (!pref.last_digest_sent_at) return true;

  const lastSent = new Date(pref.last_digest_sent_at);
  const now = new Date();
  const hoursDiff = (now - lastSent) / (1000 * 60 * 60);

  switch (pref.email_digest_frequency) {
    case 'daily':
      return hoursDiff >= 24;
    case 'weekly':
      return hoursDiff >= 168;
    case 'monthly':
      return hoursDiff >= 720;
    default:
      return false;
  }
}

function groupNotifications(notifications) {
  const grouped = {};
  notifications.forEach(n => {
    if (!grouped[n.document_id]) {
      grouped[n.document_id] = {
        documentName: n.document_name,
        events: []
      };
    }
    grouped[n.document_id].events.push(n);
  });
  return grouped;
}

function buildDigestHtml(grouped, pref) {
  let html = `
    <h2>Ihre Dokumenten-Aktivität</h2>
    <p>Hier ist eine Zusammenfassung der Aktivitäten der letzten ${pref.email_digest_frequency}:</p>
  `;

  Object.entries(grouped).forEach(([docId, group]) => {
    html += `
      <div style="border: 1px solid #e5e7eb; padding: 12px; margin: 12px 0; border-radius: 6px;">
        <h3 style="margin: 0 0 8px 0;">${group.documentName}</h3>
        <ul style="margin: 0; padding-left: 20px;">
    `;

    group.events.forEach(event => {
      html += `
        <li style="margin: 4px 0;">
          <strong>${event.title}:</strong> ${event.message}
          <br/><small style="color: #666;">${new Date(event.created_date).toLocaleString('de-DE')}</small>
        </li>
      `;
    });

    html += `</ul></div>`;
  });

  if (pref.digest_include_stats) {
    html += `
      <div style="background: #f3f4f6; padding: 12px; border-radius: 6px; margin: 12px 0;">
        <p><strong>📊 Statistiken:</strong></p>
        <ul style="margin: 4px 0; padding-left: 20px;">
          <li>Gesamt Ereignisse: ${Object.values(grouped).reduce((sum, g) => sum + g.events.length, 0)}</li>
          <li>Betroffene Dokumente: ${Object.keys(grouped).length}</li>
        </ul>
      </div>
    `;
  }

  return html;
}