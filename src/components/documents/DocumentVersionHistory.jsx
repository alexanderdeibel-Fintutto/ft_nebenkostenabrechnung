import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Clock, Download, RotateCcw, Eye, Trash2, Copy } from 'lucide-react';

export default function DocumentVersionHistory({ documentId, onVersionRestore }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [comparing, setComparing] = useState(false);

  useEffect(() => {
    loadVersions();
  }, [documentId]);

  const loadVersions = async () => {
    setLoading(true);
    try {
      const vers = await base44.entities.DocumentVersion.filter({
        document_id: documentId
      }, '-version_number');
      setVersions(vers || []);
      if (vers?.length > 0) {
        setSelectedVersion(vers[0]);
      }
    } catch (error) {
      console.error('Failed to load versions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (versionId) => {
    if (!confirm('Diese Version wiederherstellen? Das wird die aktuelle Version überschreiben.')) {
      return;
    }

    try {
      const { data } = await base44.functions.invoke('restoreDocumentVersion', {
        versionId,
        documentId
      });

      await loadVersions();
      onVersionRestore?.(data.restoredVersion);
    } catch (error) {
      console.error('Failed to restore version:', error);
    }
  };

  const deleteVersion = async (versionId) => {
    if (!confirm('Diese Version wirklich löschen?')) return;

    try {
      await base44.entities.DocumentVersion.update(versionId, {
        archived: true
      });
      await loadVersions();
    } catch (error) {
      console.error('Failed to delete version:', error);
    }
  };

  const downloadVersion = async (version) => {
    try {
      const response = await fetch(version.file_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${version.document_id}-v${version.version_number}`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download:', error);
    }
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4" />
        <h3 className="font-medium text-sm">Versionsverlauf</h3>
        <Badge variant="outline" className="text-xs">{versions.length}</Badge>
      </div>

      {loading ? (
        <p className="text-xs text-gray-600">Lade Versionen...</p>
      ) : versions.length === 0 ? (
        <p className="text-xs text-gray-600">Keine Versionen vorhanden</p>
      ) : (
        <div className="space-y-2">
          {/* Version List */}
          <div className="max-h-64 overflow-y-auto space-y-1">
            {versions.map((version) => (
              <Card
                key={version.id}
                className={`cursor-pointer transition ${
                  selectedVersion?.id === version.id ? 'border-purple-500 bg-purple-50' : ''
                }`}
                onClick={() => setSelectedVersion(version)}
              >
                <CardContent className="p-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="text-xs font-semibold">v{version.version_number}</p>
                        {version.is_current && (
                          <Badge className="bg-green-600 text-white text-xs">Aktuell</Badge>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {version.change_type}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {version.created_by} • {new Date(version.created_date).toLocaleString('de-DE')}
                      </p>
                      {version.change_description && (
                        <p className="text-xs text-gray-700 mt-1">{version.change_description}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        📦 {(version.file_size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadVersion(version);
                        }}
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                      >
                        <Download className="h-3 w-3 text-blue-600" />
                      </Button>
                      {!version.is_current && (
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRestore(version.id);
                          }}
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                        >
                          <RotateCcw className="h-3 w-3 text-orange-600" />
                        </Button>
                      )}
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteVersion(version.id);
                        }}
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                      >
                        <Trash2 className="h-3 w-3 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Version Details Panel */}
          {selectedVersion && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">
                  Version {selectedVersion.version_number} Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-600">Typ:</span>
                  <Badge variant="outline">{selectedVersion.change_type}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Erstellt:</span>
                  <span>{new Date(selectedVersion.created_date).toLocaleString('de-DE')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Von:</span>
                  <span>{selectedVersion.created_by}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Größe:</span>
                  <span>{(selectedVersion.file_size / 1024).toFixed(2)} KB</span>
                </div>
                {selectedVersion.change_description && (
                  <div>
                    <span className="text-gray-600">Änderung:</span>
                    <p className="mt-1 bg-gray-50 p-1 rounded">
                      {selectedVersion.change_description}
                    </p>
                  </div>
                )}
                {selectedVersion.restore_count > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Wiederherstellungen:</span>
                    <span>{selectedVersion.restore_count}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}