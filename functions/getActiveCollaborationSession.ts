import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Retrieves the active collaboration session for a document
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId } = await req.json();

    if (!documentId) {
      return Response.json({ error: 'Missing document ID' }, { status: 400 });
    }

    // Get active sessions for this document
    const sessions = await base44.asServiceRole.entities.CollaborationSession.filter({
      document_id: documentId,
      status: 'active'
    }, '-started_at', 1);

    const session = sessions?.[0] || null;

    return Response.json({
      success: true,
      session: session,
      is_active: session?.status === 'active'
    });
  } catch (error) {
    console.error('Active session retrieval error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});