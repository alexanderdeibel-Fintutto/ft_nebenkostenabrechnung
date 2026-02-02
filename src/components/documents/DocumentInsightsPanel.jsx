import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import {
  Lightbulb, AlertTriangle, TrendingUp, Zap, Loader,
  ThumbsUp, ThumbsDown, X, CheckCircle
} from 'lucide-react';

const insightIcons = {
  content_analysis: Lightbulb,
  risk_indicator: AlertTriangle,
  opportunity: TrendingUp,
  duplicate_detection: Zap,
  anomaly: AlertTriangle,
  trend: TrendingUp,
  recommendation: Lightbulb,
  compliance_issue: AlertTriangle
};

const severityColors = {
  low: 'bg-blue-100 text-blue-800 border-blue-300',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  high: 'bg-orange-100 text-orange-800 border-orange-300',
  critical: 'bg-red-100 text-red-800 border-red-300'
};

export default function DocumentInsightsPanel({ documentId }) {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    loadInsights();
  }, [documentId]);

  const loadInsights = async () => {
    try {
      setLoading(true);
      const data = await base44.entities.DocumentInsight.filter({
        document_id: documentId,
        dismissed: false
      }, '-generated_at', 10);
      setInsights(data || []);
    } catch (error) {
      console.error('Failed to load insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDismiss = async (insightId) => {
    try {
      await base44.entities.DocumentInsight.update(insightId, {
        dismissed: true
      });
      setInsights(insights.filter(i => i.id !== insightId));
    } catch (error) {
      console.error('Failed to dismiss insight:', error);
    }
  };

  const handleFeedback = async (insightId, feedback) => {
    try {
      await base44.entities.DocumentInsight.update(insightId, {
        user_feedback: feedback
      });
      setInsights(insights.map(i =>
        i.id === insightId ? { ...i, user_feedback: feedback } : i
      ));
    } catch (error) {
      console.error('Failed to save feedback:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-6">
        <Loader className="h-5 w-5 animate-spin text-purple-600" />
      </div>
    );
  }

  if (insights.length === 0) {
    return (
      <Card>
        <CardContent className="p-4 text-center text-xs text-gray-600">
          Keine neuen Insights verfügbar
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-sm flex items-center gap-2">
        <Lightbulb className="h-4 w-4" />
        Dokument Insights ({insights.length})
      </h3>

      {insights.map((insight) => {
        const IconComponent = insightIcons[insight.insight_type] || Lightbulb;
        const isExpanded = expandedId === insight.id;

        return (
          <Card
            key={insight.id}
            className={`border-l-4 ${
              insight.severity === 'critical'
                ? 'border-l-red-600'
                : insight.severity === 'high'
                ? 'border-l-orange-600'
                : 'border-l-blue-600'
            }`}
          >
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded flex-shrink-0 ${severityColors[insight.severity]}`}>
                  <IconComponent className="h-4 w-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-gray-900">
                        {insight.title}
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {insight.description}
                      </p>
                    </div>

                    <Badge className={`text-xs flex-shrink-0 ${severityColors[insight.severity]}`}>
                      {insight.severity}
                    </Badge>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                      {insight.recommended_action && (
                        <div className="p-2 bg-green-50 rounded border border-green-200">
                          <p className="text-xs font-semibold text-green-900">
                            📌 Empfohlene Aktion
                          </p>
                          <p className="text-xs text-green-800 mt-1">
                            {insight.recommended_action}
                          </p>
                        </div>
                      )}

                      {insight.insight_data && (
                        <div className="text-xs text-gray-600">
                          <p className="font-semibold mb-1">Details:</p>
                          <pre className="bg-gray-50 p-2 rounded text-xs overflow-auto max-h-32">
                            {JSON.stringify(insight.insight_data, null, 2)}
                          </pre>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>Hilfreich?</span>
                        <Button
                          onClick={() => handleFeedback(insight.id, 'helpful')}
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5"
                        >
                          <ThumbsUp className={`h-3 w-3 ${
                            insight.user_feedback === 'helpful' ? 'text-green-600' : 'text-gray-400'
                          }`} />
                        </Button>
                        <Button
                          onClick={() => handleFeedback(insight.id, 'not_helpful')}
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5"
                        >
                          <ThumbsDown className={`h-3 w-3 ${
                            insight.user_feedback === 'not_helpful' ? 'text-red-600' : 'text-gray-400'
                          }`} />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-1 flex-shrink-0">
                  <Button
                    onClick={() => setExpandedId(isExpanded ? null : insight.id)}
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                  >
                    <CheckCircle className="h-4 w-4 text-gray-400" />
                  </Button>
                  <Button
                    onClick={() => handleDismiss(insight.id)}
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                  >
                    <X className="h-4 w-4 text-gray-400" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}