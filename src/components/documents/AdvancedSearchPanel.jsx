import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { base44 } from '@/api/base44Client';
import {
  Search, Filter, X, Save, Loader, Sparkles, Calendar,
  Tag, FileType, Clock
} from 'lucide-react';

export default function AdvancedSearchPanel({ onResultsChange }) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({});
  const [sortBy, setSortBy] = useState('updated_date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
      setLoading(true);
      const response = await base44.functions.invoke('executeAdvancedSearch', {
        query,
        filters,
        sortBy,
        sortOrder,
        limit: 50,
        includeAIRecommendations: true
      });

      setResults(response.data.documents || []);
      setAiRecommendations(response.data.aiRecommendations);
      onResultsChange?.(response.data.documents);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSearch = async () => {
    try {
      await base44.entities.SearchFilter.create({
        name: `Search: ${query}`,
        filter_type: 'saved_search',
        query_text: query,
        filter_criteria: filters,
        sort_by: sortBy,
        sort_order: sortOrder
      });
      alert('Suche gespeichert!');
    } catch (error) {
      console.error('Failed to save search:', error);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Search className="h-4 w-4" />
            Erweiterte Suche
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-3">
          <form onSubmit={handleSearch} className="space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="Dokumente suchen..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 text-sm h-9"
              />
              <Button
                type="submit"
                disabled={loading}
                className="h-9 gap-2"
              >
                {loading ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                variant="outline"
                className="text-xs h-8 gap-1"
              >
                <Filter className="h-3 w-3" />
                Filter
              </Button>
              <Button
                type="button"
                onClick={handleSaveSearch}
                disabled={!query.trim()}
                variant="outline"
                className="text-xs h-8 gap-1"
              >
                <Save className="h-3 w-3" />
                Speichern
              </Button>
            </div>

            {showFilters && (
              <div className="p-3 bg-gray-50 rounded border space-y-2">
                <div>
                  <label className="text-xs font-semibold text-gray-700">
                    Dokumenttyp
                  </label>
                  <Input
                    placeholder="z.B. PDF, Word"
                    value={filters.document_type || ''}
                    onChange={(e) => setFilters({
                      ...filters,
                      document_type: e.target.value
                    })}
                    className="text-xs h-8 mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700">
                    Von Datum
                  </label>
                  <Input
                    type="date"
                    value={filters.dateFrom || ''}
                    onChange={(e) => setFilters({
                      ...filters,
                      dateFrom: e.target.value
                    })}
                    className="text-xs h-8 mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700">
                    Bis Datum
                  </label>
                  <Input
                    type="date"
                    value={filters.dateTo || ''}
                    onChange={(e) => setFilters({
                      ...filters,
                      dateTo: e.target.value
                    })}
                    className="text-xs h-8 mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700">
                    Sortieren nach
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full text-xs h-8 rounded border mt-1"
                  >
                    <option value="updated_date">Zuletzt aktualisiert</option>
                    <option value="created_date">Erstellungsdatum</option>
                    <option value="name">Name</option>
                  </select>
                </div>

                <Button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  variant="outline"
                  className="w-full text-xs h-8"
                >
                  Fertig
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {aiRecommendations && (
        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="p-3 space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-600" />
              <p className="text-xs font-semibold text-purple-900">AI-Empfehlungen</p>
            </div>

            {aiRecommendations.alternativeTerms?.length > 0 && (
              <div>
                <p className="text-xs text-purple-800 font-semibold">Alternative Suchbegriffe:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {aiRecommendations.alternativeTerms.map((term, i) => (
                    <button
                      key={i}
                      onClick={() => setQuery(term)}
                      className="text-xs px-2 py-1 bg-white border border-purple-300 rounded hover:bg-purple-100"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {aiRecommendations.suggestedFilters?.length > 0 && (
              <div>
                <p className="text-xs text-purple-800 font-semibold">Empfohlene Filter:</p>
                <ul className="text-xs text-purple-800 mt-1 space-y-0.5">
                  {aiRecommendations.suggestedFilters.map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {results.length > 0 && (
        <Card>
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-sm">
              Ergebnisse ({results.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2 max-h-96 overflow-y-auto">
            {results.map((doc) => (
              <div
                key={doc.id}
                className="p-2 border rounded hover:bg-gray-50 cursor-pointer"
              >
                <p className="text-xs font-semibold text-gray-900">{doc.name}</p>
                <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                  <FileType className="h-3 w-3" />
                  {doc.document_type}
                  <Clock className="h-3 w-3 ml-2" />
                  {new Date(doc.updated_date).toLocaleDateString('de-DE')}
                </div>
                {doc.tags?.length > 0 && (
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {doc.tags.slice(0, 3).map((tag, i) => (
                      <span key={i} className="text-xs bg-gray-200 px-1.5 py-0.5 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}