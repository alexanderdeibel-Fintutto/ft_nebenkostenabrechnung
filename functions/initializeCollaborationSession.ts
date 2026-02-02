import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Initialize real-time collaboration session
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, sessionType = 'real_time_edit' } = await req.json();

    if (!documentId) {
      return Response.json({ error: 'Document ID required' }, { status: 400 });
    }

    // Check document access
    const document = await base44.entities.Document.get(documentId);
    if (!document) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Generate unique session ID
    const sessionId = `collab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create collaboration session
    const session = await base44.asServiceRole.entities.CollaborationSession.create({
      document_id: documentId,
      session_id: sessionId,
      session_type: sessionType,
      participants: [{
        email: user.email,
        name: user.full_name,
        role: 'owner',
        joined_at: new Date().toISOString(),
        is_active: true
      }],
      status: 'active',
      started_at: new Date().toISOString()
    });

    // Create presence record
    const presence = await base44.asServiceRole.entities.CollaboratorPresence.create({
      document_id: documentId,
      user_email: user.email,
      user_name: user.full_name,
      status: 'active',
      cursor_color: generateCursorColor(user.email),
      session_id: sessionId,
      device_type: detectDeviceType(req.headers.get('user-agent')),
      browser: detectBrowser(req.headers.get('user-agent')),
      joined_at: new Date().toISOString(),
      is_editing: false,
      last_activity: new Date().toISOString()
    });

    // Log activity
    await base44.asServiceRole.entities.ActivityStream.create({
      document_id: documentId,
      activity_type: 'joined',
      actor_email: user.email,
      actor_name: user.full_name,
      action_description: 'trat der Sitzung bei',
      session_id: sessionId,
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      session: {
        id: session.id,
        sessionId: sessionId,
        presenceId: presence.id,
        status: 'active'
      }
    });
  } catch (error) {
    console.error('Session initialization error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function generateCursorColor(email) {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B88B', '#A3E4D7'
  ];
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = ((hash << 5) - hash) + email.charCodeAt(i);
    hash = hash & hash;
  }
  return colors[Math.abs(hash) % colors.length];
}

function detectDeviceType(userAgent) {
  if (!userAgent) return 'desktop';
  if (/mobile/i.test(userAgent)) return 'mobile';
  if (/tablet|ipad/i.test(userAgent)) return 'tablet';
  return 'desktop';
}

function detectBrowser(userAgent) {
  if (!userAgent) return 'unknown';
  if (/firefox/i.test(userAgent)) return 'Firefox';
  if (/chrome/i.test(userAgent)) return 'Chrome';
  if (/safari/i.test(userAgent)) return 'Safari';
  if (/edge/i.test(userAgent)) return 'Edge';
  return 'Other';
}