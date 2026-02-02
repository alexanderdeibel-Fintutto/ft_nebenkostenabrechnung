import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Sparkles, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AIAllocationSuggestions({ propertyId, costItems, onApplySuggestions }) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const [selectedSuggestions, setSelectedSuggestions] = useState(new Set());

  const fetchSuggestions = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('suggestCostAllocation', {
        property_id: propertyId,
        cost_items: costItems
      });
      setSuggestions(response.data);
      // Pre-select high-confidence suggestions
      const highConfidence = response.data.suggestions
        .filter(s => s.ai_confidence >= 80)
        .map((_, idx) => idx.toString());
      setSelectedSuggestions(new Set(highConfidence));
      toast.success(`${response.data.suggestions.length} Vorschläge generiert`);
    } catch (error) {
      toast.error('KI-Vorschläge fehlgeschlagen: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleSuggestion = (idx) => {
    setSelectedSuggestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(idx.toString())) {
        newSet.delete(idx.toString());
      } else {
        newSet.add(idx.toString());
      }
      return newSet;
    });
  };

  const applySuggestions = () => {
    if (!suggestions) return;

    const updatedItems = costItems.map(item => {
      const suggestion = suggestions.suggestions.find(
        s => s.cost_name.toLowerCase() === item.name.toLowerCase()
      );
      const index = suggestions.suggestions.indexOf(suggestion);

      if (suggestion && selectedSuggestions.has(index.toString())) {
        return {
          ...item,
          allocation_key: suggestion.ai_suggested_allocation
        };
      }
      return item;
    });

    onApplySuggestions?.(updatedItems);
    toast.success('Vorschläge angewendet');
  };

  if (!suggestions) {
    return (
      <Button
        onClick={fetchSuggestions}
        disabled={loading}
        variant="outline"
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            KI analysiert...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 mr-2" />
            KI-Umlageschlüssel vorschlagen
          </>
        )}
      </Button>
    );
  }

  return (
    <Card className="border-purple-200 bg-purple-50">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-600" />
            KI-Umlageschlüssel-Vorschläge
          </h3>
          <Badge variant="secondary">
            {suggestions.high_confidence_count}/{suggestions.total_items}
          </Badge>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto">
          {suggestions.suggestions.map((suggestion, idx) => (
            <label
              key={idx}
              className={`p-3 rounded-lg border-2 transition-all cursor-pointer ${
                selectedSuggestions.has(idx.toString())
                  ? 'border-purple-400 bg-white'
                  : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={selectedSuggestions.has(idx.toString())}
                  onChange={() => toggleSuggestion(idx)}
                  className="mt-1"
                />
                <div className="flex-1 text-sm">
                  <div className="font-medium">{suggestion.cost_name}</div>
                  <div className="text-gray-600">
                    {suggestion.ai_agrees_with_current ? (
                      <span className="text-green-600 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Bestätigt: {suggestion.ai_suggested_allocation}
                      </span>
                    ) : (
                      <span className="text-orange-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Empfehlung: {suggestion.ai_suggested_allocation}
                      </span>
                    )}
                  </div>
                  <div className="text-gray-500 text-xs mt-1">{suggestion.ai_reasoning}</div>
                </div>
                <Badge
                  variant={suggestion.ai_confidence >= 80 ? 'default' : 'secondary'}
                  className="ml-2"
                >
                  {suggestion.ai_confidence}%
                </Badge>
              </div>
            </label>
          ))}
        </div>

        <Alert>
          <AlertDescription className="text-xs">
            Die KI analysiert BetrKV-Vorschriften und historische Daten dieser Immobilie.
            Wähle Vorschläge aus, die du anwenden möchtest.
          </AlertDescription>
        </Alert>

        <div className="flex gap-2">
          <Button
            onClick={() => setSuggestions(null)}
            variant="outline"
            className="flex-1"
          >
            Abbrechen
          </Button>
          <Button
            onClick={applySuggestions}
            disabled={selectedSuggestions.size === 0}
            className="flex-1"
          >
            {selectedSuggestions.size} Vorschlag{selectedSuggestions.size !== 1 ? 'e' : ''} anwenden
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}