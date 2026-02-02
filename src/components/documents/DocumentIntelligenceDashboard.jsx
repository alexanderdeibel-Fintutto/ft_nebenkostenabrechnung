import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import {
  TrendingUp, Brain, AlertCircle, Lightbulb, CheckCircle,
  BarChart3, Users, Zap, Clock, Target, Loader, RefreshCw
} from 'lucide-react';

export default function DocumentIntelligenceDashboard({ documentId }) {
  const [intelligence, setIntelligence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedSection, setExpandedSection] = useState(null);

  useEffect(() => {
    loadIntelligence();
  }, [documentId]);

  const loadIntelligence = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('generateDocumentIntelligence', {
        documentId
      });

      if (response.data.intelligence) {
        setIntelligence(response.data.intelligence);
      }
    } catch (error) {
      console.error('Failed to load intelligence:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadIntelligence();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-6">
        <Loader className="h-5 w-5 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!intelligence) {
    return (
      <Card>
        <CardContent className="p-4 text-center">
          <Brain className="h-6 w-6 mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-600">Intelligence nicht verfügbar</p>
        </CardContent>
      </Card>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-700 bg-green-50';
    if (score >= 60) return 'text-orange-700 bg-orange-50';
    return 'text-red-700 bg-red-50';
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Brain className="h-4 w-4" />
          Document Intelligence
        </h3>
        <Button
          onClick={handleRefresh}
          disabled={refreshing}
          variant="outline"
          className="text-xs h-7 px-2"
        >
          <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />
          Aktualisieren
        </Button>
      </div>

      {/* Overall Score */}
      <Card className={`border-2 ${getScoreColor(intelligence.overall_score).split(' ')[1]}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600 mb-1">Gesamt Intelligence Score</p>
              <div className={`text-3xl font-bold ${getScoreColor(intelligence.overall_score).split(' ')[0]}`}>
                {Math.round(intelligence.overall_score)}%
              </div>
            </div>
            <div className="relative w-20 h-20">
              <svg className="transform -rotate-90 w-20 h-20">
                <circle cx="40" cy="40" r="35" fill="none" stroke="#e5e7eb" strokeWidth="2" />
                <circle
                  cx="40"
                  cy="40"
                  r="35"
                  fill="none"
                  stroke={
                    intelligence.overall_score >= 80 ? '#059669' :
                    intelligence.overall_score >= 60 ? '#d97706' : '#dc2626'
                  }
                  strokeWidth="2"
                  strokeDasharray={`${intelligence.overall_score * 2.2} 220`}
                />
              </svg>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      {intelligence.health_metrics && intelligence.performance_metrics && (
        <div className="grid grid-cols-2 gap-2">
          <Card>
            <CardContent className="p-3">
              <p className="text-xs text-gray-600 mb-2 flex items-center gap-1">
                <Zap className="h-3 w-3" /> Health
              </p>
              <div className="text-xl font-bold text-green-700">
                {Math.round(intelligence.health_metrics.health_score)}
              </div>
              {intelligence.health_metrics.compliance_issues > 0 && (
                <p className="text-xs text-red-600 mt-1">
                  ⚠️ {intelligence.health_metrics.compliance_issues} Issues
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3">
              <p className="text-xs text-gray-600 mb-2 flex items-center gap-1">
                <BarChart3 className="h-3 w-3" /> Engagement
              </p>
              <div className="text-xl font-bold text-blue-700">
                {Math.round(intelligence.performance_metrics.engagement_score || 0)}
              </div>
              <p className="text-xs text-gray-600 mt-1">
                👁️ {intelligence.performance_metrics.total_views} Views
              </p>
            </CardContent>
          </Card>

          {intelligence.collaboration_metrics && (
            <>
              <Card>
                <CardContent className="p-3">
                  <p className="text-xs text-gray-600 mb-2 flex items-center gap-1">
                    <Users className="h-3 w-3" /> Collaboration
                  </p>
                  <div className="text-xl font-bold text-purple-700">
                    {intelligence.collaboration_metrics.active_collaborators}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    {intelligence.collaboration_metrics.total_sessions} Sessions
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-3">
                  <p className="text-xs text-gray-600 mb-2 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> Trend
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">
                      {intelligence.collaboration_metrics.collaboration_trend === 'increasing' ? '📈' :
                       intelligence.collaboration_metrics.collaboration_trend === 'decreasing' ? '📉' : '➡️'}
                    </span>
                    <span className="text-sm font-semibold">
                      {intelligence.collaboration_metrics.collaboration_trend}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}

      {/* Insights */}
      {intelligence.insights && intelligence.insights.length > 0 && (
        <Card>
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-xs flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              AI-Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {intelligence.insights.slice(0, 3).map((insight, i) => (
              <div key={i} className="p-2 bg-gray-50 rounded border text-xs">
                <div className="flex items-start gap-2">
                  <span className="text-lg mt-0.5">
                    {insight.insight_category === 'trend' ? '📊' :
                     insight.insight_category === 'anomaly' ? '⚠️' :
                     insight.insight_category === 'opportunity' ? '💡' : '🚨'}
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{insight.insight_text}</p>
                    {insight.recommended_action && (
                      <p className="text-gray-600 mt-1">→ {insight.recommended_action}</p>
                    )}
                  </div>
                  <Badge className="text-xs">
                    {insight.impact}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {intelligence.recommendations && intelligence.recommendations.length > 0 && (
        <Card>
          <CardHeader
            className="p-3 pb-2 cursor-pointer"
            onClick={() => setExpandedSection(expandedSection === 'recs' ? null : 'recs')}
          >
            <CardTitle className="text-xs flex items-center gap-2">
              <Target className="h-4 w-4" />
              Empfehlungen ({intelligence.recommendations.length})
            </CardTitle>
          </CardHeader>
          {expandedSection === 'recs' && (
            <CardContent className="p-3 space-y-2 border-t">
              {intelligence.recommendations.map((rec, i) => (
                <div key={i} className="p-2 bg-gradient-to-r from-blue-50 to-indigo-50 rounded border-l-4 border-blue-500 text-xs">
                  <div className="flex items-start justify-between mb-1">
                    <p className="font-semibold text-gray-800">{rec.recommendation}</p>
                    <Badge className={`text-xs ${
                      rec.priority === 'critical' ? 'bg-red-600' :
                      rec.priority === 'high' ? 'bg-orange-600' :
                      rec.priority === 'medium' ? 'bg-yellow-600' : 'bg-green-600'
                    }`}>
                      {rec.priority}
                    </Badge>
                  </div>
                  <p className="text-gray-600 mb-1">📊 Impact: {rec.expected_impact}</p>
                  <p className="text-gray-600">⏱️ Effort: {rec.estimated_effort}</p>
                </div>
              ))}
            </CardContent>
          )}
        </Card>
      )}

      {/* Trend Analysis */}
      {intelligence.trend_analysis && (
        <Card>
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-xs flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Trend-Analyse (letzte {intelligence.trend_analysis.days_analyzed} Tage)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">Health:</span>
              <span className={`font-semibold ${
                intelligence.trend_analysis.health_trend?.includes('improving') ? 'text-green-700' :
                intelligence.trend_analysis.health_trend?.includes('declining') ? 'text-red-700' : 'text-gray-700'
              }`}>
                {intelligence.trend_analysis.health_trend}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">Engagement:</span>
              <span className={`font-semibold ${
                intelligence.trend_analysis.engagement_trend?.includes('increasing') ? 'text-green-700' :
                intelligence.trend_analysis.engagement_trend?.includes('decreasing') ? 'text-red-700' : 'text-gray-700'
              }`}>
                {intelligence.trend_analysis.engagement_trend}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">Collaboration:</span>
              <span className={`font-semibold ${
                intelligence.trend_analysis.collaboration_trend?.includes('increasing') ? 'text-green-700' :
                intelligence.trend_analysis.collaboration_trend?.includes('decreasing') ? 'text-red-700' : 'text-gray-700'
              }`}>
                {intelligence.trend_analysis.collaboration_trend}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Confidence */}
      {intelligence.confidence_score !== undefined && (
        <div className="text-center text-xs text-gray-600">
          <p>Konfidenz: {Math.round(intelligence.confidence_score * 100)}%</p>
        </div>
      )}
    </div>
  );
}