import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Retrieves document metrics for a specific period
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, period = 'daily' } = await req.json();

    if (!documentId) {
      return Response.json({ error: 'Missing document ID' }, { status: 400 });
    }

    // Get today's date for daily period
    const today = new Date().toISOString().split('T')[0];

    // Get or create metrics record
    const existingMetrics = await base44.asServiceRole.entities.DocumentMetrics.filter({
      document_id: documentId,
      period: period,
      period_date: today
    });

    let metrics = existingMetrics?.[0];

    if (!metrics) {
      // Create new metrics record
      metrics = await base44.asServiceRole.entities.DocumentMetrics.create({
        document_id: documentId,
        period: period,
        period_date: today,
        total_views: 0,
        unique_viewers: 0,
        total_downloads: 0,
        total_shares: 0,
        collaboration_score: 50,
        engagement_trend: 'stable',
        collaboration_sessions: 0,
        total_comments: 0,
        annotation_count: 0
      });
    }

    return Response.json({
      success: true,
      metrics: metrics,
      period: period,
      period_date: today
    });
  } catch (error) {
    console.error('Metrics retrieval error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});