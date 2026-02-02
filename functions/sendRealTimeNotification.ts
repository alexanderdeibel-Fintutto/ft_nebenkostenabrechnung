import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Sends real-time notifications for document sharing events
 * Respects user notification preferences
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const {
      recipientEmail,
      notificationType,
      documentId,
      documentName,
      actorEmail,
      actorName,
      metadata = {}
    } = await req.json();

    // Get notification preferences
    const prefs = await base44.asServiceRole.entities.NotificationPreference.filter({
      user_email: recipientEmail
    });

    const preference = prefs?.[0] || {};

    // Check if user wants notifications for this type
    const shouldNotify = checkNotificationPreference(notificationType, preference);

    if (!shouldNotify) {
      return Response.json({ success: true, skipped: true });
    }

    // Create notification record
    const { title, message } = getNotificationContent(notificationType, documentName, actorName);

    const notification = await base44.asServiceRole.entities.SystemNotification.create({
      recipient_email: recipientEmail,
      notification_type: notificationType,
      title,
      message,
      document_id: documentId,
      document_name: documentName,
      actor_email: actorEmail,
      actor_name: actorName,
      action_url: `/documents/${documentId}`,
      priority: getPriority(notificationType),
      metadata
    });

    // Update unread count
    if (preference.id) {
      await base44.asServiceRole.entities.NotificationPreference.update(
        preference.id,
        { unread_notification_count: (preference.unread_notification_count || 0) + 1 }
      );
    }

    // Send email immediately for high priority
    if (getPriority(notificationType) === 'high') {
      await base44.integrations.Core.SendEmail({
        to: recipientEmail,
        subject: `📌 ${title}`,
        body: message
      });

      await base44.asServiceRole.entities.SystemNotification.update(
        notification.id,
        { sent_via_email: true }
      );
    }

    return Response.json({
      success: true,
      notificationId: notification.id
    });
  } catch (error) {
    console.error('Notification send error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function checkNotificationPreference(type, pref) {
  const prefs = {
    share_created: pref.notify_on_share ?? true,
    share_revoked: pref.notify_on_revoke ?? true,
    document_accessed: pref.notify_on_access ?? false,
    document_downloaded: pref.notify_on_download ?? true,
    share_expired: pref.notify_on_expiry ?? true,
    permission_changed: true,
    public_link_accessed: false,
    batch_operation_complete: true
  };
  return prefs[type];
}

function getPriority(type) {
  const priorities = {
    share_revoked: 'high',
    permission_changed: 'high',
    share_created: 'normal',
    document_downloaded: 'normal',
    document_accessed: 'low',
    share_expired: 'normal',
    public_link_accessed: 'low',
    batch_operation_complete: 'normal'
  };
  return priorities[type] || 'normal';
}

function getNotificationContent(type, docName, actorName) {
  const contents = {
    share_created: {
      title: `Dokument geteilt`,
      message: `${actorName || actorName} hat das Dokument "${docName}" mit Ihnen geteilt.`
    },
    share_revoked: {
      title: `Zugriff entzogen`,
      message: `Ihr Zugriff auf "${docName}" wurde entzogen.`
    },
    document_accessed: {
      title: `Dokument angesehen`,
      message: `${actorName} hat das Dokument "${docName}" angesehen.`
    },
    document_downloaded: {
      title: `Dokument heruntergeladen`,
      message: `${actorName} hat das Dokument "${docName}" heruntergeladen.`
    },
    share_expired: {
      title: `Freigabe abgelaufen`,
      message: `Die Freigabe für "${docName}" ist abgelaufen.`
    },
    permission_changed: {
      title: `Berechtigungen geändert`,
      message: `Die Berechtigungen für "${docName}" wurden aktualisiert.`
    },
    public_link_accessed: {
      title: `Public Link aufgerufen`,
      message: `Der Public Link für "${docName}" wurde angesehen.`
    },
    batch_operation_complete: {
      title: `Batch-Operation abgeschlossen`,
      message: `Eine Batch-Operation mit "${docName}" ist abgeschlossen.`
    }
  };
  return contents[type] || { title: 'Benachrichtigung', message: 'Eine Aktion wurde durchgeführt.' };
}