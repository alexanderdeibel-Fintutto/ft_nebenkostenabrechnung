import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { ArrowRight, FileText, Clock } from 'lucide-react';

export default function DocumentComparisonView({ documentId }) {
  const [versions, setVersions] = useState([]);
  const [selectedVersion1, setSelectedVersion1] = useState(null);
  const [selectedVersion2, setSelectedVersion2] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVersions();
  }, [documentId]);

  const loadVersions = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.DocumentVersion.filter({
        document_id: documentId
      }, '-version_number');
      setVersions(data || []);
      
      if (data && data.length >= 2) {
        setSelectedVersion1(data[1].id);
        setSelectedVersion2(data[0].id);
      }
    } catch (error) {
      console.error('Failed to load versions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompare = async () => {
    if (!selectedVersion1 || !selectedVersion2) {
      alert('Bitte zwei Versionen auswählen');
      return;
    }

    setLoading(true);
    try {
      const v1 = versions.find(v => v.id === selectedVersion1);
      const v2 = versions.find(v => v.id === selectedVersion2);

      const { data } = await base44.functions.invoke('compareDocumentVersions', {
        version1Id: selectedVersion1,
        version2Id: selectedVersion2,
        documentId
      });

      setComparison({
        version1: v1,
        version2: v2,
        changes: data.changes,
        stats: data.stats
      });
    } catch (error) {
      console.error('Comparison failed:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !comparison) return <p className="text-xs text-gray-600">Lade Versionen...</p>;

  return (
    <div className="space-y-3">
      {/* Version Selector */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Versionen vergleichen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {/* Version 1 */}
            <div>
              <label className="text-xs font-semibold block mb-1">Ältere Version:</label>
              <select
                value={selectedVersion1 || ''}
                onChange={(e) => setSelectedVersion1(e.target.value)}
                className="w-full p-2 border rounded text-xs"
              >
                <option value="">Auswählen...</option>
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    v{v.version_number} - {new Date(v.created_date).toLocaleDateString('de-DE')}
                  </option>
                ))}
              </select>
            </div>

            {/* Version 2 */}
            <div>
              <label className="text-xs font-semibold block mb-1">Neuere Version:</label>
              <select
                value={selectedVersion2 || ''}
                onChange={(e) => setSelectedVersion2(e.target.value)}
                className="w-full p-2 border rounded text-xs"
              >
                <option value="">Auswählen...</option>
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    v{v.version_number} - {new Date(v.created_date).toLocaleDateString('de-DE')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button
            onClick={handleCompare}
            disabled={!selectedVersion1 || !selectedVersion2}
            className="w-full text-xs h-7"
          >
            <ArrowRight className="h-3 w-3 mr-1" />
            Vergleichen
          </Button>
        </CardContent>
      </Card>

      {/* Comparison Results */}
      {comparison && (
        <div className="space-y-2">
          {/* Comparison Stats */}
          <Card className="bg-gradient-to-r from-blue-50 to-cyan-50">
            <CardContent className="p-2">
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p className="text-gray-600">Hinzugefügt</p>
                  <p className="text-lg font-bold text-green-600">+{comparison.stats.added}</p>
                </div>
                <div>
                  <p className="text-gray-600">Entfernt</p>
                  <p className="text-lg font-bold text-red-600">-{comparison.stats.removed}</p>
                </div>
                <div>
                  <p className="text-gray-600">Geändert</p>
                  <p className="text-lg font-bold text-orange-600">{comparison.stats.modified}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Version Info */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            <Card>
              <CardContent className="p-2">
                <p className="text-gray-600 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Ältere Version
                </p>
                <p className="font-semibold mt-1">v{comparison.version1.version_number}</p>
                <p className="text-gray-500">
                  {new Date(comparison.version1.created_date).toLocaleDateString('de-DE')}
                </p>
              </CardContent>
            </Card>

            <Card className="flex items-center justify-center">
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </Card>

            <Card>
              <CardContent className="p-2">
                <p className="text-gray-600 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Neuere Version
                </p>
                <p className="font-semibold mt-1">v{comparison.version2.version_number}</p>
                <p className="text-gray-500">
                  {new Date(comparison.version2.created_date).toLocaleDateString('de-DE')}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Changes */}
          {comparison.changes && comparison.changes.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Änderungen</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {comparison.changes.slice(0, 10).map((change, i) => (
                  <div key={i} className="p-2 bg-gray-50 rounded text-xs">
                    <Badge
                      className={`mb-1 ${
                        change.type === 'added'
                          ? 'bg-green-100 text-green-800'
                          : change.type === 'removed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {change.type === 'added' ? '+' : change.type === 'removed' ? '-' : '~'} {change.type}
                    </Badge>
                    <p className="text-gray-700 mt-1">{change.text}</p>
                  </div>
                ))}
                {comparison.changes.length > 10 && (
                  <p className="text-xs text-gray-500 text-center">
                    ... und {comparison.changes.length - 10} weitere
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}