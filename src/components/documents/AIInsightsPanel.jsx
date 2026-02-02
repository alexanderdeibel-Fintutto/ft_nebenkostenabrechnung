import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Sparkles, Loader, Tag, Folder, AlertCircle, CheckCircle } from 'lucide-react';

export default function AIInsightsPanel({ documentId, documentName }) {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadInsight();
  }, [documentId]);

  const loadInsight = async () => {
    try {
      const data = await base44.entities.AIDocumentInsight.filter({
        document_id: documentId
      });
      if (data && data.length > 0) {
        setInsight(data[0]);
      }
    } catch (error) {
      console.error('Failed to load insight:', error);
    }
  };

  const handleGenerateInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await base44.functions.invoke('processDocumentWithAI', {
        documentId,
        documentName
      });

      if (data.success) {
        await loadInsight();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyTags = async () => {
    if (!insight) return;
    setApplying(true);
    try {
      await base44.functions.invoke('autoTagDocument', {
        documentId,
        suggestedTags: insight.tags
      });
    } catch (error) {
      console.error('Failed to apply tags:', error);
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Generate Button */}
      {!insight && (
        <Card className="border-purple-300 bg-purple-50">
          <CardContent className="p-3">
            <p className="text-xs text-gray-700 mb-2">
              Lassen Sie KI-Insights für dieses Dokument generieren - automatische Zusammenfassung, Tags und Kategorisierung.
            </p>
            <Button
              onClick={handleGenerateInsights}
              disabled={loading}
              className="w-full text-xs h-7 bg-purple-600 hover:bg-purple-700"
            >
              {loading ? (
                <>
                  <Loader className="h-3 w-3 mr-1 animate-spin" />
                  Wird verarbeitet...
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3 mr-1" />
                  KI-Insights generieren
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-red-300 bg-red-50">
          <CardContent className="p-2">
            <div className="flex gap-2">
              <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-700">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {insight && (
        <div className="space-y-3">
          {/* Processing Status */}
          <Card className={
            insight.processing_status === 'completed' ? 'border-green-300 bg-green-50' :
            insight.processing_status === 'processing' ? 'border-blue-300 bg-blue-50' :
            'border-gray-300 bg-gray-50'
          }>
            <CardContent className="p-2">
              <div className="flex items-center gap-2">
                {insight.processing_status === 'completed' && (
                  <>
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <p className="text-xs text-green-700">Verarbeitung abgeschlossen</p>
                  </>
                )}
                {insight.processing_status === 'processing' && (
                  <>
                    <Loader className="h-4 w-4 text-blue-600 animate-spin" />
                    <p className="text-xs text-blue-700">Wird verarbeitet...</p>
                  </>
                )}
                {insight.processing_status === 'failed' && (
                  <>
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <p className="text-xs text-red-700">{insight.processing_error}</p>
                  </>
                )}
              </div>
              {insight.processing_time_ms && (
                <p className="text-xs text-gray-600 mt-1">
                  Verarbeitungszeit: {Math.round(insight.processing_time_ms / 1000)}s
                </p>
              )}
            </CardContent>
          </Card>

          {/* Summary */}
          {insight.summary && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Zusammenfassung</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-gray-700 leading-relaxed">{insight.summary}</p>
              </CardContent>
            </Card>
          )}

          {/* Category */}
          {insight.predicted_category && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-1">
                  <Folder className="h-4 w-4" />
                  Kategorie
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Badge className="bg-purple-100 text-purple-800 text-xs">
                    {insight.predicted_category}
                  </Badge>
                  {insight.category_confidence && (
                    <span className="text-xs text-gray-600">
                      {Math.round(insight.category_confidence * 100)}% Konfidenz
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tags */}
          {insight.tags && insight.tags.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-1">
                  <Tag className="h-4 w-4" />
                  Vorgeschlagene Tags
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex flex-wrap gap-1">
                  {insight.tags.map((tag, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <Button
                  onClick={handleApplyTags}
                  disabled={applying}
                  variant="outline"
                  className="w-full text-xs h-7"
                >
                  {applying ? 'Wird angewendet...' : 'Tags anwenden'}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Key Points */}
          {insight.key_points && insight.key_points.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Wichtige Punkte</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-xs">
                  {insight.key_points.slice(0, 5).map((point, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-purple-600">•</span>
                      <span className="text-gray-700">{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Compliance Flags */}
          {insight.compliance_flags && insight.compliance_flags.length > 0 && (
            <Card className="border-orange-300 bg-orange-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Compliance-Flaggen</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {insight.compliance_flags.map((flag, i) => (
                  <div key={i} className="p-1.5 bg-white rounded text-xs">
                    <Badge
                      className={`mb-1 ${
                        flag.severity === 'high'
                          ? 'bg-red-100 text-red-800'
                          : flag.severity === 'medium'
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {flag.flag_type}
                    </Badge>
                    <p className="text-gray-700 mt-0.5">{flag.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Confidence Score */}
          {insight.confidence_score && (
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
              <CardContent className="p-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Gesamtvertrauen</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
                        style={{ width: `${insight.confidence_score * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold">{Math.round(insight.confidence_score * 100)}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}