import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { TrendingUp, TrendingDown, Activity, Zap, AlertCircle, CheckCircle2, Loader } from 'lucide-react';

export default function DocumentHealthDashboard({ documentId }) {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);

  useEffect(() => {
    loadHealthScore();
  }, [documentId]);

  const loadHealthScore = async () => {
    setLoading(true);
    try {
      const scores = await base44.entities.DocumentHealthScore.filter({
        document_id: documentId
      }, '-calculated_at', 1);

      if (scores?.length > 0) {
        setHealth(scores[0]);
      }
    } catch (error) {
      console.error('Failed to load health score:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      const response = await base44.functions.invoke('calculateDocumentHealth', {
        documentId
      });

      if (response.data.success) {
        await loadHealthScore();
      }
    } catch (error) {
      console.error('Failed to recalculate health:', error);
    } finally {
      setRecalculating(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'from-green-100 to-green-50';
    if (score >= 60) return 'from-yellow-100 to-yellow-50';
    return 'from-red-100 to-red-50';
  };

  const getSeverityColor = (severity) => {
    const colors = {
      'low': 'bg-blue-100 text-blue-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'high': 'bg-red-100 text-red-800'
    };
    return colors[severity] || colors.low;
  };

  if (loading) {
    return <p className="text-xs text-gray-600">Lade Health-Score...</p>;
  }

  if (!health) {
    return (
      <Card>
        <CardContent className="p-4 text-center space-y-3">
          <p className="text-sm text-gray-600">Noch keine Health-Bewertung vorhanden</p>
          <Button
            onClick={handleRecalculate}
            className="text-xs bg-purple-600"
          >
            Jetzt berechnen
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {/* Overall Score */}
      <Card className={`bg-gradient-to-r ${getScoreBg(health.overall_score)}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">Document Health Score</h3>
            <Button
              onClick={handleRecalculate}
              disabled={recalculating}
              variant="outline"
              className="text-xs h-7"
            >
              {recalculating ? (
                <Loader className="h-3 w-3 animate-spin" />
              ) : (
                <Activity className="h-3 w-3" />
              )}
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className={`text-5xl font-bold ${getScoreColor(health.overall_score)}`}>
                {Math.round(health.overall_score)}
              </div>
              <p className="text-xs text-gray-600 mt-1">
                {health.overall_score >= 80 ? '✓ Excellent' :
                 health.overall_score >= 60 ? '⚠ Good' : '✗ Needs Work'}
              </p>
            </div>

            <div className="flex-1 space-y-2">
              {health.trend === 'improving' ? (
                <div className="flex items-center gap-2 text-green-700 text-xs">
                  <TrendingUp className="h-4 w-4" />
                  <span>Improving</span>
                </div>
              ) : health.trend === 'declining' ? (
                <div className="flex items-center gap-2 text-red-700 text-xs">
                  <TrendingDown className="h-4 w-4" />
                  <span>Declining</span>
                </div>
              ) : (
                <div className="text-xs text-gray-600">Stable</div>
              )}

              {health.previous_score !== undefined && (
                <p className="text-xs text-gray-600">
                  Previous: {Math.round(health.previous_score)}
                </p>
              )}

              {health.days_since_last_update !== undefined && (
                <p className="text-xs text-gray-600">
                  Updated {health.days_since_last_update} days ago
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Score Breakdown */}
      <Card>
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-xs">Score-Aufschlüsselung</CardTitle>
        </CardHeader>
        <CardContent className="p-3 space-y-2">
          {[
            { label: 'Vollständigkeit', score: health.completeness_score },
            { label: 'Organisation', score: health.organization_score },
            { label: 'Sharing', score: health.sharing_score },
            { label: 'Lifecycle', score: health.lifecycle_score },
            { label: 'Sicherheit', score: health.security_score }
          ].map((item, i) => (
            <div key={i} className="space-y-0.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold">{item.label}</span>
                <span className="text-gray-600">{Math.round(item.score || 0)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full transition-all ${
                    item.score >= 80 ? 'bg-green-600' :
                    item.score >= 60 ? 'bg-yellow-600' : 'bg-red-600'
                  }`}
                  style={{ width: `${item.score || 0}%` }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Compliance Issues */}
      {health.compliance_issues?.length > 0 && (
        <Card className="border-red-300">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-600" />
              Compliance-Probleme ({health.compliance_issues.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {health.compliance_issues.map((issue, i) => (
              <div key={i} className="border rounded p-2 text-xs space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold">{issue.issue_type}</div>
                  <Badge className={getSeverityColor(issue.severity)}>
                    {issue.severity === 'high' ? '🔴' :
                     issue.severity === 'medium' ? '🟡' : '🔵'}
                  </Badge>
                </div>
                <p className="text-gray-700">{issue.description}</p>
                {issue.recommended_action && (
                  <div className="bg-blue-50 p-1.5 rounded border-l-2 border-blue-600">
                    <p className="text-xs text-blue-800">
                      💡 {issue.recommended_action}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {health.recommendations?.length > 0 && (
        <Card className="border-purple-300 bg-purple-50">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-xs flex items-center gap-2">
              <Zap className="h-4 w-4 text-purple-600" />
              Empfehlungen ({health.recommendations.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-1.5">
            {health.recommendations.map((rec, i) => (
              <div key={i} className="bg-white p-2 rounded border text-xs">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold flex-1">{rec.recommendation}</p>
                  {rec.estimated_time_minutes && (
                    <span className="text-gray-600 text-xs whitespace-nowrap">
                      ⏱ {rec.estimated_time_minutes}m
                    </span>
                  )}
                </div>
                {rec.priority && (
                  <Badge
                    variant="outline"
                    className={`text-xs mt-1 ${
                      rec.priority === 'high' ? 'border-red-600 text-red-600' :
                      rec.priority === 'medium' ? 'border-yellow-600 text-yellow-600' :
                      'border-green-600 text-green-600'
                    }`}
                  >
                    {rec.priority}
                  </Badge>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Success State */}
      {health.compliance_issues?.length === 0 && health.overall_score >= 80 && (
        <Card className="bg-green-50 border-green-300">
          <CardContent className="p-4 text-center">
            <CheckCircle2 className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-green-800">Glückwunsch!</p>
            <p className="text-xs text-green-700">
              Dieses Dokument ist in ausgezeichnetem Zustand
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}