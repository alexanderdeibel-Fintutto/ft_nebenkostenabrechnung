import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Copy, Loader, Zap, FileText, List, Clock, BarChart3 } from 'lucide-react';

const SUMMARY_TYPES = [
  { id: 'executive', label: '📊 Executive Summary', desc: 'Kurze Übersicht für Entscheidungsträger' },
  { id: 'detailed', label: '📄 Detailliert', desc: 'Vollständige Zusammenfassung aller Punkte' },
  { id: 'bullet_points', label: '✓ Stichpunkte', desc: 'Kernpunkte als Aufzählung' },
  { id: 'timeline', label: '⏱️ Zeitstrahl', desc: 'Chronologische Zusammenfassung' }
];

export default function SmartSummaryGenerator({ documentId, onSummaryGenerated }) {
  const [summaries, setSummaries] = useState({});
  const [loading, setLoading] = useState(false);
  const [generatingType, setGeneratingType] = useState(null);
  const [selectedType, setSelectedType] = useState('executive');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadSummaries();
  }, [documentId]);

  const loadSummaries = async () => {
    try {
      const data = await base44.entities.DocumentSummary.filter({
        document_id: documentId,
        processing_status: 'completed'
      });

      const summariesByType = {};
      data?.forEach(s => {
        summariesByType[s.summary_type] = s;
      });
      setSummaries(summariesByType);
    } catch (error) {
      console.error('Failed to load summaries:', error);
    }
  };

  const handleGenerateSummary = async (summaryType) => {
    setGeneratingType(summaryType);
    try {
      const response = await base44.functions.invoke('generateDocumentSummary', {
        documentId,
        summaryType
      });

      if (response.data.success) {
        await loadSummaries();
        onSummaryGenerated?.(response.data.summary);
      }
    } catch (error) {
      console.error('Failed to generate summary:', error);
    } finally {
      setGeneratingType(null);
    }
  };

  const handleCopyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRateSummary = async (summaryId, rating) => {
    try {
      await base44.entities.DocumentSummary.update(summaryId, { user_rating: rating });
      await loadSummaries();
    } catch (error) {
      console.error('Failed to rate summary:', error);
    }
  };

  const currentSummary = summaries[selectedType];

  return (
    <div className="space-y-3">
      {/* Summary Type Selector */}
      <div className="grid grid-cols-2 gap-2">
        {SUMMARY_TYPES.map(type => (
          <button
            key={type.id}
            onClick={() => setSelectedType(type.id)}
            className={`p-2 rounded border-2 transition-all text-left text-xs ${
              selectedType === type.id
                ? 'border-purple-600 bg-purple-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="font-semibold">{type.label}</div>
            <div className="text-gray-600 text-xs mt-0.5">{type.desc}</div>
          </button>
        ))}
      </div>

      {/* Summary Display */}
      {currentSummary ? (
        <Card className="border-green-300 bg-green-50">
          <CardHeader className="p-3 pb-2">
            <div className="flex justify-between items-start">
              <CardTitle className="text-xs flex items-center gap-2">
                <Zap className="h-4 w-4 text-purple-600" />
                {SUMMARY_TYPES.find(t => t.id === selectedType)?.label}
              </CardTitle>
              <Button
                onClick={() => handleCopyToClipboard(currentSummary.summary_text)}
                variant="outline"
                className="text-xs h-6 px-2"
              >
                <Copy className="h-3 w-3" />
                {copied ? 'Kopiert!' : 'Kopieren'}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {/* Summary Text */}
            <div className="bg-white p-3 rounded border border-green-200 text-xs leading-relaxed text-gray-800 max-h-40 overflow-y-auto">
              {currentSummary.summary_text}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              <div className="bg-white p-1.5 rounded border">
                <div className="font-semibold text-green-700">{currentSummary.length_summary_words}</div>
                <div className="text-gray-600">Wörter</div>
              </div>
              <div className="bg-white p-1.5 rounded border">
                <div className="font-semibold text-blue-700">
                  {Math.round((1 - (currentSummary.compression_ratio || 0.5)) * 100)}%
                </div>
                <div className="text-gray-600">Komprimiert</div>
              </div>
              <div className="bg-white p-1.5 rounded border">
                <div className="font-semibold text-orange-700">
                  {currentSummary.processing_time_ms ? Math.round(currentSummary.processing_time_ms / 1000) : 0}s
                </div>
                <div className="text-gray-600">Verarbeitet</div>
              </div>
            </div>

            {/* Key Entities */}
            {currentSummary.key_entities?.length > 0 && (
              <div>
                <p className="text-xs font-semibold mb-1">🏷️ Wichtige Entitäten:</p>
                <div className="flex flex-wrap gap-1">
                  {currentSummary.key_entities.slice(0, 5).map((entity, i) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {entity.entity_text} ({entity.entity_type})
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Topics */}
            {currentSummary.topics?.length > 0 && (
              <div>
                <p className="text-xs font-semibold mb-1">📚 Themen:</p>
                <div className="flex flex-wrap gap-1">
                  {currentSummary.topics.slice(0, 4).map((topic, i) => (
                    <Badge key={i} className="text-xs">
                      {topic.topic}
                      <span className="text-xs ml-1">({Math.round(topic.relevance_score * 100)}%)</span>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Sentiment */}
            {currentSummary.sentiment_analysis && (
              <div className="bg-white p-2 rounded border text-xs">
                <div className="font-semibold mb-1">😊 Sentiment:</div>
                <div className="flex items-center gap-2">
                  <span className={`font-semibold ${
                    currentSummary.sentiment_analysis.overall_sentiment === 'positive' ? 'text-green-700' :
                    currentSummary.sentiment_analysis.overall_sentiment === 'negative' ? 'text-red-700' : 'text-gray-700'
                  }`}>
                    {currentSummary.sentiment_analysis.overall_sentiment}
                  </span>
                  <div className="flex-1 bg-gray-200 rounded h-1.5">
                    <div
                      className="bg-purple-600 h-1.5 rounded"
                      style={{
                        width: `${((currentSummary.sentiment_analysis.sentiment_score || 0) + 1) * 50}%`
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Action Items */}
            {currentSummary.action_items?.length > 0 && (
              <div>
                <p className="text-xs font-semibold mb-1">✓ Aktionspunkte:</p>
                <div className="space-y-1">
                  {currentSummary.action_items.slice(0, 3).map((item, i) => (
                    <div key={i} className="bg-white p-1.5 rounded border text-xs">
                      <div className="font-semibold">{item.action}</div>
                      <div className="text-gray-600 text-xs">
                        {item.assignee && <span>📌 {item.assignee}</span>}
                        {item.deadline && <span> | 📅 {item.deadline}</span>}
                        {item.priority && (
                          <Badge className="ml-1 text-xs">{item.priority}</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rating */}
            <div className="border-t pt-2">
              <p className="text-xs font-semibold mb-1">Zusammenfassung bewerten:</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(rating => (
                  <button
                    key={rating}
                    onClick={() => handleRateSummary(currentSummary.id, rating)}
                    className={`text-lg transition-all ${
                      currentSummary.user_rating === rating ? 'scale-125' : 'opacity-50 hover:opacity-75'
                    }`}
                  >
                    ⭐
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-3 text-center space-y-2">
            <FileText className="h-6 w-6 mx-auto text-gray-400" />
            <p className="text-xs text-gray-600">
              Keine {SUMMARY_TYPES.find(t => t.id === selectedType)?.label} vorhanden
            </p>
            <Button
              onClick={() => handleGenerateSummary(selectedType)}
              disabled={generatingType === selectedType}
              className="w-full text-xs h-7 bg-purple-600"
            >
              {generatingType === selectedType ? (
                <Loader className="h-3 w-3 animate-spin" />
              ) : (
                <Zap className="h-3 w-3" />
              )}
              {generatingType === selectedType ? 'Generiere...' : 'Generieren'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Generate All Button */}
      <Button
        onClick={() => {
          SUMMARY_TYPES.forEach(t => {
            if (!summaries[t.id]) handleGenerateSummary(t.id);
          });
        }}
        variant="outline"
        className="w-full text-xs h-7"
      >
        <Zap className="h-3 w-3" />
        Alle Zusammenfassungen generieren
      </Button>
    </div>
  );
}