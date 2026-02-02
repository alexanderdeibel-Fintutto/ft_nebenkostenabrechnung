import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { GitBranch, Loader, ChevronDown, Plus, Trash2, Eye, ArrowRight } from 'lucide-react';

export default function DocumentVersionControl({ documentId }) {
  const [versions, setVersions] = useState([]);
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [compareFrom, setCompareFrom] = useState(null);
  const [compareTo, setCompareTo] = useState(null);
  const [diff, setDiff] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expandedVersion, setExpandedVersion] = useState(null);

  useEffect(() => {
    loadVersions();
  }, [documentId]);

  const loadVersions = async () => {
    try {
      const data = await base44.entities.DocumentVersion.filter({
        document_id: documentId
      }, '-created_date');
      setVersions(data || []);
      if (data?.length > 0) {
        setSelectedVersion(data[0]);
      }
    } catch (error) {
      console.error('Failed to load versions:', error);
    }
  };

  const handleCompareVersions = async (fromId, toId) => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('compareDocumentVersions', {
        documentId,
        versionFromId: fromId,
        versionToId: toId
      });

      if (response.data.diff) {
        setDiff(response.data.diff);
        setCompareFrom(fromId);
        setCompareTo(toId);
      }
    } catch (error) {
      console.error('Failed to compare versions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'major':
        return 'bg-red-100 text-red-800';
      case 'moderate':
        return 'bg-orange-100 text-orange-800';
      case 'minor':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-3">
      {/* Version List */}
      <Card>
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-xs flex items-center gap-2">
            <GitBranch className="h-4 w-4" />
            Versionshistorie ({versions.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 space-y-2 max-h-64 overflow-y-auto">
          {versions.length === 0 ? (
            <p className="text-xs text-gray-600 text-center py-4">Keine Versionen vorhanden</p>
          ) : (
            versions.map((version, idx) => (
              <div key={version.id}>
                <button
                  onClick={() => setExpandedVersion(expandedVersion === version.id ? null : version.id)}
                  className="w-full p-2 rounded border hover:bg-gray-50 transition-all text-left"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-gray-900">
                          Version {version.version}
                        </span>
                        {idx === 0 && (
                          <Badge className="text-xs bg-blue-100 text-blue-800">Aktuell</Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mt-0.5">
                        Von: {version.created_by}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(version.created_date).toLocaleDateString('de-DE', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-gray-400 transition-transform ${
                        expandedVersion === version.id ? 'transform rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                {expandedVersion === version.id && (
                  <div className="ml-2 mt-1 p-2 bg-gray-50 rounded border text-xs space-y-1.5">
                    {version.change_summary && (
                      <div>
                        <p className="font-semibold text-gray-700">📝 {version.change_summary}</p>
                      </div>
                    )}

                    {idx < versions.length - 1 && (
                      <Button
                        onClick={() => handleCompareVersions(versions[idx + 1].id, version.id)}
                        variant="outline"
                        className="w-full text-xs h-6"
                        disabled={loading}
                      >
                        {loading && compareFrom === versions[idx + 1].id && compareTo === version.id ? (
                          <Loader className="h-3 w-3 animate-spin" />
                        ) : (
                          <ArrowRight className="h-3 w-3" />
                        )}
                        Vergleich mit vorheriger Version
                      </Button>
                    )}

                    {selectedVersion?.id === version.id && (
                      <Badge className="text-xs bg-green-100 text-green-800">Ausgewählt</Badge>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Diff Viewer */}
      {diff && (
        <Card className="border-purple-300 bg-purple-50">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-xs">
              Vergleich: Version {diff.version_from_id.split('-')[0]} → Version {diff.version_to_id.split('-')[0]}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {/* Summary Stats */}
            <div className="grid grid-cols-4 gap-1.5 text-xs bg-white p-2 rounded border">
              <div className="text-center">
                <div className="font-bold text-blue-700">{diff.changes_summary?.total_changes || 0}</div>
                <p className="text-gray-600">Änderungen</p>
              </div>
              <div className="text-center">
                <div className="font-bold text-green-700">+{diff.changes_summary?.additions || 0}</div>
                <p className="text-gray-600">Hinzugefügt</p>
              </div>
              <div className="text-center">
                <div className="font-bold text-red-700">-{diff.changes_summary?.deletions || 0}</div>
                <p className="text-gray-600">Entfernt</p>
              </div>
              <div className="text-center">
                <div className="font-bold text-orange-700">~{diff.changes_summary?.modifications || 0}</div>
                <p className="text-gray-600">Geändert</p>
              </div>
            </div>

            {/* Impact Badge */}
            {diff.change_impact && (
              <Badge className={`text-xs ${getImpactColor(diff.change_impact)}`}>
                {diff.change_impact.toUpperCase()} Impact
              </Badge>
            )}

            {/* Detailed Changes */}
            {diff.content_changes && diff.content_changes.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold">📋 Detaillierte Änderungen:</p>
                {diff.content_changes.slice(0, 5).map((change, i) => (
                  <div
                    key={i}
                    className={`p-2 rounded border-l-4 text-xs ${
                      change.change_type === 'added'
                        ? 'bg-green-50 border-green-500'
                        : change.change_type === 'removed'
                        ? 'bg-red-50 border-red-500'
                        : 'bg-orange-50 border-orange-500'
                    }`}
                  >
                    <div className="font-semibold mb-1">
                      {change.change_type === 'added' ? '➕' : change.change_type === 'removed' ? '➖' : '🔄'}{' '}
                      {change.field_name}
                    </div>
                    {change.old_value && (
                      <p className="text-gray-700 mb-1">
                        <span className="line-through text-red-700">{change.old_value.substring(0, 100)}</span>
                      </p>
                    )}
                    {change.new_value && (
                      <p className="text-gray-700">
                        <span className="text-green-700">{change.new_value.substring(0, 100)}</span>
                      </p>
                    )}
                  </div>
                ))}
                {diff.content_changes.length > 5 && (
                  <p className="text-xs text-gray-600 text-center">
                    +{diff.content_changes.length - 5} weitere Änderungen
                  </p>
                )}
              </div>
            )}

            {/* Metadata Changes */}
            {diff.metadata_changes && (
              <div className="bg-white p-2 rounded border text-xs space-y-1">
                <p className="font-semibold">🏷️ Metadaten-Änderungen:</p>
                {diff.metadata_changes.tags?.added?.length > 0 && (
                  <p className="text-green-700">➕ Tags: {diff.metadata_changes.tags.added.join(', ')}</p>
                )}
                {diff.metadata_changes.tags?.removed?.length > 0 && (
                  <p className="text-red-700">➖ Tags: {diff.metadata_changes.tags.removed.join(', ')}</p>
                )}
                {diff.metadata_changes.category_changed && (
                  <p className="text-orange-700">
                    Kategorie: {diff.metadata_changes.old_category} → {diff.metadata_changes.new_category}
                  </p>
                )}
              </div>
            )}

            {/* AI Analysis */}
            {diff.ai_analysis && (
              <div className="bg-indigo-50 p-2 rounded border border-indigo-200 text-xs">
                <p className="font-semibold text-indigo-900 mb-1">🤖 AI-Analyse:</p>
                <p className="text-indigo-800">{diff.ai_analysis}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}