import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Sends notifications when documents are shared
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { shareData, recipients, documentName, customMessage } = await req.json();

    if (!shareData || !recipients || !documentName) {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const results = [];

    for (const recipient of recipients) {
      try {
        const emailBody = buildNotificationEmail({
          recipientName: recipient.name || recipient.email,
          recipientEmail: recipient.email,
          documentName,
          accessLevel: shareData.access_level,
          expiresAt: shareData.expires_at,
          customMessage,
          shareLink: `${Deno.env.get('APP_URL')}/shared/${shareData.access_token}`,
          senderName: user.full_name
        });

        // Send via email integration
        const emailResult = await base44.integrations.Core.SendEmail({
          to: recipient.email,
          subject: `${user.full_name} hat ein Dokument mit dir geteilt: ${documentName}`,
          body: emailBody,
          from_name: 'Document Sharing'
        });

        results.push({
          email: recipient.email,
          sent: true,
          timestamp: new Date().toISOString()
        });

        // Log the share event
        try {
          await base44.entities.UsageTracking.create({
            user_email: user.email,
            feature: 'document_sharing',
            action: 'share_notification_sent',
            resource_id: shareData.id,
            status: 'success'
          });
        } catch (e) {
          console.error('Failed to log usage:', e.message);
        }
      } catch (error) {
        results.push({
          email: recipient.email,
          sent: false,
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }

    const successCount = results.filter(r => r.sent).length;

    return Response.json({
      success: successCount > 0,
      message: `${successCount}/${recipients.length} Benachrichtigungen versendet`,
      results,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function buildNotificationEmail(data) {
  const {
    recipientName,
    documentName,
    accessLevel,
    expiresAt,
    customMessage,
    shareLink,
    senderName
  } = data;

  const expiryText = expiresAt
    ? `Zugang verfällt am: ${new Date(expiresAt).toLocaleDateString('de-DE')}`
    : 'Unbegrenzter Zugang';

  const permissionText = {
    view: 'Ansehen',
    edit: 'Ansehen & Bearbeiten',
    admin: 'Vollständiger Zugriff'
  }[accessLevel] || accessLevel;

  return `
Hallo ${recipientName},

${senderName} hat das Dokument "${documentName}" mit dir geteilt.

**Berechtigungen:** ${permissionText}
**${expiryText}**

${customMessage ? `\n**Nachricht:** ${customMessage}\n` : ''}

[Dokument öffnen](${shareLink})

---
Verwalte deine geteilten Dokumente in deinem Konto.
  `.trim();
}