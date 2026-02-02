import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Track document activity in real-time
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
      activityType,
      actionDescription,
      changeSummary = {},
      mentions = [],
      sessionId
    } = await req.json();

    if (!documentId || !activityType) {
      return Response.json({ 
        error: 'Document ID and activity type required' 
      }, { status: 400 });
    }

    // Create activity record
    const activity = await base44.asServiceRole.entities.ActivityStream.create({
      document_id: documentId,
      activity_type: activityType,
      actor_email: user.email,
      actor_name: user.full_name,
      action_description: actionDescription,
      change_summary: changeSummary,
      mentions: mentions,
      session_id: sessionId,
      timestamp: new Date().toISOString()
    });

    // Update presence if editing
    if (activityType === 'edited') {
      try {
        const presence = await base44.asServiceRole.entities.CollaboratorPresence.filter(
          { document_id: documentId, user_email: user.email },
          '-last_activity',
          1
        );

        if (presence.length > 0) {
          await base44.asServiceRole.entities.CollaboratorPresence.update(
            presence[0].id,
            {
              is_editing: true,
              last_activity: new Date().toISOString()
            }
          );
        }
      } catch (error) {
        console.error('Failed to update presence:', error);
      }
    }

    // Send mentions notifications
    for (const mentionEmail of mentions) {
      try {
        await base44.asServiceRole.entities.DocumentNotification.create({
          document_id: documentId,
          recipient_email: mentionEmail,
          notification_type: 'comment_mentioned',
          actor_email: user.email,
          actor_name: user.full_name,
          title: `${user.full_name} hat Sie erwähnt`,
          message: actionDescription,
          priority: 'high',
          channel: ['in_app', 'email']
        });
      } catch (error) {
        console.error(`Failed to notify ${mentionEmail}:`, error);
      }
    }

    return Response.json({
      success: true,
      activity: activity
    });
  } catch (error) {
    console.error('Activity tracking error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});