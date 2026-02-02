import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Handles user mentions in comments and sends notifications
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { commentId, mentionedEmails, documentId, documentName } = await req.json();

    if (!commentId || !mentionedEmails || !documentId) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const comment = await base44.entities.DocumentComment.list();
    const targetComment = comment?.find(c => c.id === commentId);

    if (!targetComment) {
      return Response.json({ error: 'Comment not found' }, { status: 404 });
    }

    // Send notifications to mentioned users
    const notifications = [];

    for (const email of mentionedEmails) {
      if (email === user.email) continue; // Skip self mentions

      const notification = await base44.asServiceRole.entities.SystemNotification.create({
        recipient_email: email,
        notification_type: 'user_mentioned',
        title: 'Sie wurden erwähnt',
        message: `${user.full_name} hat Sie in einem Kommentar erwähnt`,
        document_id: documentId,
        document_name: documentName,
        actor_email: user.email,
        actor_name: user.full_name,
        action_url: `/documents/${documentId}?commentId=${commentId}`,
        priority: 'normal'
      });

      notifications.push(notification);

      // Send email
      await base44.integrations.Core.SendEmail({
        to: email,
        subject: `Sie wurden erwähnt in "${documentName}"`,
        body: `${user.full_name} hat Sie in einem Kommentar erwähnt.\n\nNachricht: ${targetComment.content}`
      });
    }

    // Update mentions in comment
    await base44.entities.DocumentComment.update(commentId, {
      mentions: mentionedEmails
    });

    return Response.json({
      success: true,
      notificationsCount: notifications.length
    });
  } catch (error) {
    console.error('Mention error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});