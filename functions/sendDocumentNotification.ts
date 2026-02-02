import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Sends document notifications to users via multiple channels
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      documentId,
      recipientEmails,
      notificationType,
      title,
      message,
      priority = 'normal',
      actionUrl,
      relatedData
    } = await req.json();

    if (!documentId || !recipientEmails?.length || !notificationType) {
      return Response.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const createdNotifications = [];
    const now = new Date().toISOString();

    // Create notifications for each recipient
    for (const recipientEmail of recipientEmails) {
      try {
        // Get recipient's preferences
        const prefs = await base44.asServiceRole.entities.NotificationPreference.filter({
          user_email: recipientEmail,
          notification_type: notificationType
        });

        const preference = prefs?.[0];
        const isEnabled = preference?.enabled !== false;

        if (!isEnabled) continue;

        // Determine channels
        const channels = [];
        if (preference?.channels?.in_app !== false) channels.push('in_app');
        if (preference?.channels?.email !== false) channels.push('email');
        if (preference?.channels?.push !== false) channels.push('push');

        // Create notification
        const notification = await base44.asServiceRole.entities.DocumentNotification.create({
          document_id: documentId,
          recipient_email: recipientEmail,
          notification_type: notificationType,
          actor_email: user.email,
          actor_name: user.full_name,
          title,
          message,
          action_url: actionUrl,
          related_data: relatedData,
          priority,
          channel: channels,
          sent_channels: channels.map(c => ({
            channel: c,
            sent_at: now,
            status: 'pending'
          })),
          created_at: now,
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        });

        // Send email if enabled (only for app users)
          if (channels.includes('email')) {
            try {
              const emailChannels = notification.sent_channels.map(c =>
                c.channel === 'email' ? { ...c, status: 'sent' } : c
              );

              try {
                await base44.integrations.Core.SendEmail({
                  to: recipientEmail,
                  subject: `[Document] ${title}`,
                  body: `
                    <h2>${title}</h2>
                    <p>${message}</p>
                    <p><strong>Von:</strong> ${user.full_name} (${user.email})</p>
                    <p><strong>Priorität:</strong> ${priority}</p>
                    ${actionUrl ? `<p><a href="${actionUrl}">Zum Dokument</a></p>` : ''}
                  `
                });
              } catch (sendError) {
                if (sendError.message?.includes('outside the app')) {
                  // Ignore - external users get in-app notification only
                  emailChannels.forEach(c => {
                    if (c.channel === 'email') c.status = 'skipped';
                  });
                } else {
                  throw sendError;
                }
              }

              await base44.asServiceRole.entities.DocumentNotification.update(
                notification.id,
                { sent_channels: emailChannels }
              );
            } catch (error) {
              console.error(`Failed to send notification to ${recipientEmail}:`, error);
              await base44.asServiceRole.entities.DocumentNotification.update(
                notification.id,
                {
                  sent_channels: notification.sent_channels.map(c =>
                    c.channel === 'email' ? { ...c, status: 'failed' } : c
                  )
                }
              );
            }
          }

        createdNotifications.push(notification);
      } catch (error) {
        console.error(`Failed to create notification for ${recipientEmail}:`, error);
      }
    }

    // Log activity
    await base44.asServiceRole.entities.ActivityLog.create({
      document_id: documentId,
      activity_type: 'accessed',
      actor_email: user.email,
      actor_name: user.full_name,
      action_description: `Benachrichtigungen versendet (${notificationType}) an ${recipientEmails.length} Empfänger`,
      metadata: {
        notification_type: notificationType,
        recipient_count: recipientEmails.length,
        priority
      },
      timestamp: now
    });

    return Response.json({
      success: true,
      notifications: createdNotifications,
      sentCount: createdNotifications.length
    });
  } catch (error) {
    console.error('Notification error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});