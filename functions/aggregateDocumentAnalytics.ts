import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Aggregates document analytics for dashboards
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      documentId = null,
      period = 'month',
      includeComparison = false
    } = await req.json();

    // Calculate date ranges
    const now = new Date();
    const current = getPeriodRange(period, now);
    const previous = getPeriodRange(period, new Date(now.getTime() - getPeriodMs(period)));

    // Get metrics
    let filter = { created_by: user.email };
    if (documentId) {
      filter.document_id = documentId;
    }

    const currentMetrics = await base44.asServiceRole.entities.DocumentMetrics.filter(
      {
        ...filter,
        period_date: {
          $gte: current.start,
          $lte: current.end
        }
      }
    );

    const previousMetrics = includeComparison
      ? await base44.asServiceRole.entities.DocumentMetrics.filter({
          ...filter,
          period_date: {
            $gte: previous.start,
            $lte: previous.end
          }
        })
      : [];

    // Aggregate data
    const aggregated = {
      current: aggregateMetrics(currentMetrics),
      previous: includeComparison ? aggregateMetrics(previousMetrics) : null,
      trends: calculateTrends(
        aggregateMetrics(currentMetrics),
        includeComparison ? aggregateMetrics(previousMetrics) : null
      ),
      topDocuments: getTopDocuments(currentMetrics, 10),
      engagementScore: calculateEngagementScore(currentMetrics),
      generatedAt: new Date().toISOString()
    };

    return Response.json({
      success: true,
      analytics: aggregated,
      period,
      documentId
    });
  } catch (error) {
    console.error('Analytics aggregation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function getPeriodRange(period, date) {
  const ranges = {
    day: () => ({
      start: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
      end: new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
    }),
    week: () => {
      const start = new Date(date);
      start.setDate(date.getDate() - date.getDay());
      const end = new Date(start);
      end.setDate(start.getDate() + 7);
      return { start, end };
    },
    month: () => ({
      start: new Date(date.getFullYear(), date.getMonth(), 1),
      end: new Date(date.getFullYear(), date.getMonth() + 1, 1)
    }),
    year: () => ({
      start: new Date(date.getFullYear(), 0, 1),
      end: new Date(date.getFullYear() + 1, 0, 1)
    })
  };
  return ranges[period]?.() || ranges.month();
}

function getPeriodMs(period) {
  const periods = {
    day: 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
    month: 30 * 24 * 60 * 60 * 1000,
    year: 365 * 24 * 60 * 60 * 1000
  };
  return periods[period] || periods.month;
}

function aggregateMetrics(metrics) {
  if (!metrics || metrics.length === 0) {
    return {
      total_views: 0,
      unique_viewers: 0,
      total_downloads: 0,
      total_shares: 0,
      collaboration_score: 0,
      avg_session_duration: 0
    };
  }

  return {
    total_views: metrics.reduce((sum, m) => sum + (m.total_views || 0), 0),
    unique_viewers: new Set(
      metrics.flatMap(m => m.unique_viewers ? [m.unique_viewers] : [])
    ).size,
    total_downloads: metrics.reduce((sum, m) => sum + (m.total_downloads || 0), 0),
    total_shares: metrics.reduce((sum, m) => sum + (m.total_shares || 0), 0),
    collaboration_score: (
      metrics.reduce((sum, m) => sum + (m.collaboration_score || 0), 0) /
      metrics.length
    ),
    avg_session_duration: (
      metrics.reduce((sum, m) => sum + (m.avg_session_duration_minutes || 0), 0) /
      metrics.length
    )
  };
}

function calculateTrends(current, previous) {
  if (!previous) return {};

  return {
    views_trend: ((current.total_views - previous.total_views) / (previous.total_views || 1)) * 100,
    downloads_trend: ((current.total_downloads - previous.total_downloads) / (previous.total_downloads || 1)) * 100,
    collaboration_trend: current.collaboration_score > previous.collaboration_score ? 'up' : 'down'
  };
}

function getTopDocuments(metrics, limit) {
  return metrics
    .sort((a, b) => (b.total_views || 0) - (a.total_views || 0))
    .slice(0, limit)
    .map(m => ({
      document_id: m.document_id,
      views: m.total_views,
      downloads: m.total_downloads,
      shares: m.total_shares
    }));
}

function calculateEngagementScore(metrics) {
  if (!metrics || metrics.length === 0) return 0;

  const avgScore = metrics.reduce((sum, m) => sum + (m.collaboration_score || 0), 0) / metrics.length;
  return Math.min(avgScore, 100);
}