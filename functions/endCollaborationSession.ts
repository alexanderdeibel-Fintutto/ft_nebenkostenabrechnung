import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Ends an active collaboration session
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { sessionId } = await req.json();

    if (!sessionId) {
      return Response.json({ error: 'Missing session ID' }, { status: 400 });
    }

    // Get session
    const sessions = await base44.asServiceRole.entities.CollaborationSession.filter({
      session_id: sessionId
    });

    const session = sessions?.[0];

    if (!session) {
      return Response.json({ error: 'Session not found' }, { status: 404 });
    }

    const endTime = new Date();
    const startTime = new Date(session.started_at);
    const durationMinutes = Math.floor((endTime - startTime) / 60000);

    // Update session
    const updatedSession = await base44.asServiceRole.entities.CollaborationSession.update(
      session.id,
      {
        status: 'completed',
        ended_at: endTime.toISOString(),
        duration_minutes: durationMinutes
      }
    );

    // Log activity
    await base44.asServiceRole.entities.ActivityLog.create({
      document_id: session.document_id,
      activity_type: 'workflow_completed',
      actor_email: user.email,
      actor_name: user.full_name,
      action_description: `Collaboration Session beendet (${durationMinutes}m, ${session.changes_made} Änderungen)`,
      metadata: {
        session_id: sessionId,
        duration_minutes: durationMinutes,
        changes_made: session.changes_made,
        comments_count: session.comments_count
      },
      is_important: session.changes_made > 0,
      timestamp: endTime.toISOString()
    });

    return Response.json({
      success: true,
      session: updatedSession,
      summary: {
        duration_minutes: durationMinutes,
        changes_made: session.changes_made,
        comments_count: session.comments_count,
        participants_count: session.participants?.length || 0
      }
    });
  } catch (error) {
    console.error('Session end error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});