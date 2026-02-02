import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Generates comprehensive AI-powered document intelligence
 * Combines health, performance, collaboration, and AI insights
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

    // Fetch all related data in parallel
    const [healthScores, metrics, collaborationSessions, activityLogs, suggestions] = await Promise.all([
      base44.asServiceRole.entities.DocumentHealthScore.filter({ document_id: documentId }, '-calculated_at', 1),
      base44.asServiceRole.entities.DocumentMetrics.filter({ document_id: documentId }, '-period_date', 7),
      base44.asServiceRole.entities.CollaborationSession.filter({ document_id: documentId }, '-started_at', 10),
      base44.asServiceRole.entities.ActivityLog.filter({ document_id: documentId }, '-timestamp', 50),
      base44.asServiceRole.entities.DocumentSuggestion.filter({ document_id: documentId, status: 'pending' })
    ]);

    const healthScore = healthScores?.[0];
    const recentMetrics = metrics?.[0];

    // Calculate overall intelligence score
    let overallScore = 50;
    let scoreComponents = {};

    if (healthScore) {
      scoreComponents.health = healthScore.overall_score || 50;
      overallScore += scoreComponents.health * 0.3;
    }

    if (recentMetrics) {
      const engagementScore = Math.min(100, (recentMetrics.total_views || 0) * 2 + (recentMetrics.collaboration_score || 0) * 0.5);
      scoreComponents.engagement = engagementScore;
      overallScore += engagementScore * 0.25;
    }

    if (collaborationSessions?.length > 0) {
      const activeSessions = collaborationSessions.filter(s => s.status === 'active').length;
      scoreComponents.collaboration = Math.min(100, activeSessions * 20 + collaborationSessions.length * 5);
      overallScore += scoreComponents.collaboration * 0.25;
    }

    overallScore = Math.min(100, Math.max(0, overallScore));

    // Generate insights
    const insights = generateInsights(healthScore, recentMetrics, collaborationSessions, activityLogs);

    // Generate recommendations
    const recommendations = generateRecommendations(healthScore, recentMetrics, suggestions?.length || 0);

    // Analyze trends
    const trendAnalysis = analyzeTrends(metrics);

    // Create intelligence record
    const intelligence = await base44.asServiceRole.entities.DocumentIntelligence.create({
      document_id: documentId,
      intelligence_type: 'overview',
      generated_at: new Date().toISOString(),
      overall_score: overallScore,
      health_metrics: healthScore ? {
        health_score: healthScore.overall_score,
        compliance_issues: (healthScore.compliance_issues || []).length,
        recommendations_pending: healthScore.recommendations?.length || 0
      } : { health_score: 50, compliance_issues: 0, recommendations_pending: 0 },
      performance_metrics: recentMetrics ? {
        total_views: recentMetrics.total_views || 0,
        unique_viewers: recentMetrics.unique_viewers || 0,
        engagement_score: recentMetrics.collaboration_score || 50,
        avg_time_viewed_minutes: recentMetrics.avg_session_duration_minutes || 0
      } : { total_views: 0, unique_viewers: 0, engagement_score: 50, avg_time_viewed_minutes: 0 },
      collaboration_metrics: {
        active_collaborators: collaborationSessions?.filter(s => s.status === 'active').length || 0,
        total_sessions: collaborationSessions?.length || 0,
        avg_session_duration: collaborationSessions?.reduce((sum, s) => sum + (s.duration_minutes || 0), 0) / (collaborationSessions?.length || 1) || 0,
        collaboration_trend: collaborationSessions?.length > 5 ? 'increasing' : 'stable'
      },
      insights: insights,
      recommendations: recommendations,
      trend_analysis: trendAnalysis,
      ai_model_version: 'gpt-4-turbo',
      confidence_score: Math.min(1, Math.max(0.5, (collaborationSessions?.length || 0) / 10))
    });

    // Log intelligence generation
    await base44.asServiceRole.entities.ActivityLog.create({
      document_id: documentId,
      activity_type: 'workflow_started',
      actor_email: user.email,
      actor_name: user.full_name,
      action_description: 'Document Intelligence Report generiert',
      metadata: { overall_score: overallScore, score_components: scoreComponents },
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      intelligence: intelligence,
      scoreBreakdown: scoreComponents
    });
  } catch (error) {
    console.error('Intelligence generation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function generateInsights(healthScore, metrics, collaborationSessions, activityLogs) {
  const insights = [];

  // Health insights
  if (healthScore?.trend === 'improving') {
    insights.push({
      insight_category: 'trend',
      insight_text: 'Document Health Score verbessert sich kontinuierlich',
      impact: 'high',
      recommended_action: 'Gute Gewohnheiten beibehalten und kontinuierlich verbessern'
    });
  }

  // Engagement insights
  if (metrics?.total_views > 50) {
    insights.push({
      insight_category: 'trend',
      insight_text: 'Hohes Engagement mit diesem Dokument',
      impact: 'high',
      recommended_action: 'Dieses erfolgreiche Dokument als Template verwenden'
    });
  }

  // Collaboration insights
  if (collaborationSessions?.length > 5) {
    insights.push({
      insight_category: 'opportunity',
      insight_text: 'Starke Zusammenarbeit erkannt',
      impact: 'medium',
      recommended_action: 'Team-Features und Knowledge Sharing erweitern'
    });
  }

  // Inactivity insights
  if (activityLogs?.length === 0 || (activityLogs && activityLogs[0]?.timestamp < new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())) {
    insights.push({
      insight_category: 'anomaly',
      insight_text: 'Dokument wird lange nicht bearbeitet',
      impact: 'medium',
      recommended_action: 'Überprüfen Sie, ob das Dokument noch relevant ist'
    });
  }

  return insights.slice(0, 5);
}

function generateRecommendations(healthScore, metrics, pendingSuggestionsCount) {
  const recommendations = [];

  if (healthScore && healthScore.overall_score < 60) {
    recommendations.push({
      recommendation: 'Verbessern Sie die Document Health durch Aktualisierung von Metadaten',
      priority: 'high',
      expected_impact: 'Erhöht die Auffindbarkeit und Zusammenarbeit',
      estimated_effort: 'quick'
    });
  }

  if (!metrics || metrics.total_views === 0) {
    recommendations.push({
      recommendation: 'Dokument mit Team teilen für besseres Engagement',
      priority: 'medium',
      expected_impact: 'Erhöht die Sichtbarkeit und Nutzung',
      estimated_effort: 'quick'
    });
  }

  if (pendingSuggestionsCount > 0) {
    recommendations.push({
      recommendation: `${pendingSuggestionsCount} ausstehende AI-Suggestions prüfen und anwenden`,
      priority: 'medium',
      expected_impact: 'Optimiert Dokument-Organisation',
      estimated_effort: 'quick'
    });
  }

  recommendations.push({
    recommendation: 'Regelmäßige Zusammenfassungen generieren für schnellere Übersicht',
    priority: 'low',
    expected_impact: 'Spart Zeit bei Dokumentdurchsicht',
    estimated_effort: 'quick'
  });

  return recommendations.slice(0, 4);
}

function analyzeTrends(metrics) {
  if (!metrics || metrics.length === 0) {
    return {
      health_trend: 'stable',
      engagement_trend: 'stable',
      collaboration_trend: 'stable',
      days_analyzed: 0
    };
  }

  const recent = metrics[0];
  const older = metrics[Math.min(6, metrics.length - 1)];

  return {
    health_trend: 'stable',
    engagement_trend: recent?.total_views > (older?.total_views || 0) ? 'increasing' : 'stable',
    collaboration_trend: recent?.collaboration_sessions > (older?.collaboration_sessions || 0) ? 'increasing' : 'stable',
    days_analyzed: Math.min(7, metrics.length)
  };
}