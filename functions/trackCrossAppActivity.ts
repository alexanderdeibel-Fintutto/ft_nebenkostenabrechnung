import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Tracke Cross-App Aktivitäten (für Analytics & Monitoring)
 * POST /functions/v1/trackCrossAppActivity
 * 
 * Body: {
 *   activityType: 'document_viewed' | 'document_edited' | 'share_created' | 'share_revoked',
 *   documentId: string,
 *   sourceApp: string,
 *   targetApp?: string,
 *   metadata?: object
 * }
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await req.json();
    const { activityType, documentId, sourceApp, targetApp, metadata } = payload;

    if (!activityType || !documentId || !sourceApp) {
      return Response.json({
        error: 'Missing required fields'
      }, { status: 400 });
    }

    // Activity loggen
    const { data: activity, error: logError } = await base44.asServiceRole.supabase
      .from('cross_app_activities')
      .insert([{
        user_email: user.email,
        activity_type: activityType,
        document_id: documentId,
        source_app: sourceApp,
        target_app: targetApp,
        metadata,
        timestamp: new Date().toISOString()
      }])
      .select()
      .single();

    if (logError) throw logError;

    // Optional: Update Document Stats
    if (['document_viewed', 'document_edited'].includes(activityType)) {
      await updateDocumentStats(documentId, activityType, base44);
    }

    return Response.json({
      success: true,
      activity
    });

  } catch (error) {
    console.error('Track activity error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function updateDocumentStats(documentId, activityType, base44) {
  try {
    const doc = await base44.asServiceRole.entities.Document.get(documentId);
    if (!doc) return;

    const stats = doc.access_stats || {
      views: 0,
      edits: 0,
      lastAccessedAt: null
    };

    if (activityType === 'document_viewed') {
      stats.views = (stats.views || 0) + 1;
    } else if (activityType === 'document_edited') {
      stats.edits = (stats.edits || 0) + 1;
    }

    stats.lastAccessedAt = new Date().toISOString();

    await base44.asServiceRole.entities.Document.update(documentId, {
      access_stats: stats
    });
  } catch (error) {
    console.error('Update stats error:', error);
  }
}