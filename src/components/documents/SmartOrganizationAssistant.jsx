import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Wand2, Loader, ThumbsUp, ThumbsDown, CheckCircle2, X, Zap } from 'lucide-react';

export default function SmartOrganizationAssistant({ documentId, onApplySuggestion }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedSuggestions, setSelectedSuggestions] = useState(new Set());
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    loadSuggestions();
  }, [documentId]);

  const loadSuggestions = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.DocumentSuggestion.filter({
        document_id: documentId,
        status: { $in: ['pending', 'accepted'] }
      }, '-created_date', 20);

      setSuggestions(data || []);
    } catch (error) {
      console.error('Failed to load suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSuggestions = async () => {
    setGenerating(true);
    try {
      const response = await base44.functions.invoke('generateDocumentSuggestions', {
        documentId
      });

      if (response.data.success) {
        await loadSuggestions();
      }
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleSuggestion = (suggestionId) => {
    const newSelected = new Set(selectedSuggestions);
    if (newSelected.has(suggestionId)) {
      newSelected.delete(suggestionId);
    } else {
      newSelected.add(suggestionId);
    }
    setSelectedSuggestions(newSelected);
  };

  const handleApplySuggestions = async () => {
    if (selectedSuggestions.size === 0) {
      alert('Bitte wählen Sie mindestens eine Suggestion aus');
      return;
    }

    setApplying(true);
    try {
      const suggestionsToApply = suggestions.filter(s => selectedSuggestions.has(s.id));

      const response = await base44.functions.invoke('applySuggestionsToDocument', {
        documentId,
        suggestionIds: Array.from(selectedSuggestions)
      });

      if (response.data.success) {
        await loadSuggestions();
        setSelectedSuggestions(new Set());
        onApplySuggestion?.();
      }
    } catch (error) {
      console.error('Failed to apply suggestions:', error);
    } finally {
      setApplying(false);
    }
  };

  const handleFeedback = async (suggestionId, rating, accepted) => {
    try {
      const suggestion = suggestions.find(s => s.id === suggestionId);
      if (!suggestion) return;

      await base44.entities.DocumentSuggestion.update(suggestionId, {
        feedback_rating: rating,
        status: accepted ? 'accepted' : 'rejected'
      });

      await loadSuggestions();
    } catch (error) {
      console.error('Failed to save feedback:', error);
    }
  };

  const getConfidenceColor = (score) => {
    if (score >= 0.8) return 'bg-green-100 text-green-800';
    if (score >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getSuggestionIcon = (type) => {
    const icons = {
      'tag': '🏷️',
      'category': '📁',
      'template': '📄',
      'workflow': '🔄',
      'sharing': '👥',
      'retention': '⏰',
      'organization': '✨'
    };
    return icons[type] || '💡';
  };

  if (loading) {
    return <p className="text-xs text-gray-600">Lade Suggestions...</p>;
  }

  return (
    <div className="space-y-2">
      {/* Header with Generate Button */}
      <div className="flex gap-2 mb-2">
        <Button
          onClick={handleGenerateSuggestions}
          disabled={generating}
          className="flex-1 text-xs h-8 bg-purple-600 gap-1"
        >
          {generating ? (
            <Loader className="h-3 w-3 animate-spin" />
          ) : (
            <Wand2 className="h-3 w-3" />
          )}
          {generating ? 'Generiere...' : 'AI Suggestions'}
        </Button>

        {selectedSuggestions.size > 0 && (
          <Button
            onClick={handleApplySuggestions}
            disabled={applying}
            className="flex-1 text-xs h-8 bg-green-600 gap-1"
          >
            {applying ? (
              <Loader className="h-3 w-3 animate-spin" />
            ) : (
              <CheckCircle2 className="h-3 w-3" />
            )}
            Anwenden ({selectedSuggestions.size})
          </Button>
        )}
      </div>

      {/* Suggestions List */}
      <div className="space-y-1.5 max-h-96 overflow-y-auto">
        {suggestions.length === 0 ? (
          <Card>
            <CardContent className="p-3 text-center text-xs text-gray-600">
              <Zap className="h-6 w-6 mx-auto mb-1 opacity-50" />
              Keine Suggestions vorhanden. Klicken Sie auf "AI Suggestions" um welche zu generieren.
            </CardContent>
          </Card>
        ) : (
          suggestions.map(suggestion => (
            <Card
              key={suggestion.id}
              className={`cursor-pointer transition-all ${
                selectedSuggestions.has(suggestion.id)
                  ? 'ring-2 ring-purple-600 bg-purple-50'
                  : 'hover:bg-gray-50'
              } ${suggestion.status === 'applied' ? 'opacity-60' : ''}`}
              onClick={() => handleToggleSuggestion(suggestion.id)}
            >
              <CardContent className="p-2 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm">{getSuggestionIcon(suggestion.suggestion_type)}</span>
                      <span className="font-semibold text-xs">{suggestion.suggestion_text}</span>
                      {suggestion.status === 'applied' && (
                        <CheckCircle2 className="h-3 w-3 text-green-600" />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 ml-6">{suggestion.reasoning}</p>
                  </div>
                  
                  <Badge className={`text-xs whitespace-nowrap ${getConfidenceColor(suggestion.confidence_score)}`}>
                    {Math.round(suggestion.confidence_score * 100)}%
                  </Badge>
                </div>

                {/* Feedback Buttons - Only show for pending/accepted */}
                {suggestion.status !== 'applied' && !suggestion.feedback_rating && (
                  <div className="flex gap-1 ml-6 mt-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFeedback(suggestion.id, 5, true);
                      }}
                      className="flex items-center gap-0.5 px-2 py-1 text-xs rounded bg-green-100 text-green-700 hover:bg-green-200"
                    >
                      <ThumbsUp className="h-3 w-3" />
                      Gut
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFeedback(suggestion.id, 1, false);
                      }}
                      className="flex items-center gap-0.5 px-2 py-1 text-xs rounded bg-red-100 text-red-700 hover:bg-red-200"
                    >
                      <ThumbsDown className="h-3 w-3" />
                      Schlecht
                    </button>
                  </div>
                )}

                {/* Feedback Rating Display */}
                {suggestion.feedback_rating && (
                  <div className="flex items-center gap-1 ml-6 text-xs">
                    <span>Rating:</span>
                    {[...Array(5)].map((_, i) => (
                      <span
                        key={i}
                        className={i < suggestion.feedback_rating ? '⭐' : '☆'}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Stats */}
      {suggestions.length > 0 && (
        <div className="grid grid-cols-3 gap-2 text-xs">
          <Card>
            <CardContent className="p-2 text-center">
              <div className="font-bold text-purple-600">{suggestions.length}</div>
              <div className="text-gray-600">Gesamt</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-2 text-center">
              <div className="font-bold text-green-600">
                {suggestions.filter(s => s.status === 'applied').length}
              </div>
              <div className="text-gray-600">Angewendet</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-2 text-center">
              <div className="font-bold text-yellow-600">
                {suggestions.filter(s => s.status === 'pending').length}
              </div>
              <div className="text-gray-600">Ausstehend</div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}