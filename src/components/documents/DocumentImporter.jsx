import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Upload, Loader, CheckCircle, AlertCircle, FileUp } from 'lucide-react';

export default function DocumentImporter({ onImportComplete }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importStatus, setImportStatus] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [importConfig, setImportConfig] = useState({
    preserve_metadata: true,
    preserve_permissions: false,
    merge_tags: true,
    overwrite_existing: false
  });

  const handleFileSelect = (e) => {
    if (e.target.files?.[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;

    setIsImporting(true);
    setImportStatus('processing');
    setImportProgress(0);

    try {
      // Upload file first
      const uploadResponse = await base44.integrations.Core.UploadFile({
        file: selectedFile
      });

      setImportProgress(50);

      // Import documents
      const response = await base44.functions.invoke('importDocuments', {
        source_file_url: uploadResponse.file_url,
        import_type: 'batch',
        import_mappings: importConfig
      });

      if (response.data.success && response.data.import) {
        setImportProgress(100);
        setImportStatus('completed');

        if (onImportComplete) {
          onImportComplete(response.data.import);
        }

        setTimeout(() => {
          setIsOpen(false);
          setImportStatus(null);
          setSelectedFile(null);
        }, 2000);
      }
    } catch (error) {
      console.error('Import failed:', error);
      setImportStatus('failed');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="outline"
        className="text-xs h-8"
      >
        <Upload className="h-3 w-3 mr-1" />
        Importieren
      </Button>

      {isOpen && (
        <Card className="mt-2 border-green-300 bg-green-50">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-xs flex items-center gap-2">
              <FileUp className="h-4 w-4" />
              Document Import
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-3">
            {/* File Upload */}
            <div className="border-2 border-dashed border-green-300 rounded p-3 text-center">
              <input
                type="file"
                onChange={handleFileSelect}
                accept=".zip,.json,.csv"
                className="hidden"
                id="file-input"
              />
              <label htmlFor="file-input" className="cursor-pointer">
                <p className="text-xs font-semibold text-gray-700 mb-1">
                  {selectedFile ? selectedFile.name : 'Datei auswählen oder hier ablegen'}
                </p>
                <p className="text-xs text-gray-600">ZIP, JSON oder CSV</p>
              </label>
            </div>

            {/* Options */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={importConfig.preserve_metadata}
                  onChange={(e) =>
                    setImportConfig({
                      ...importConfig,
                      preserve_metadata: e.target.checked
                    })
                  }
                  className="w-3 h-3"
                />
                <span>Metadaten beibehalten</span>
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={importConfig.preserve_permissions}
                  onChange={(e) =>
                    setImportConfig({
                      ...importConfig,
                      preserve_permissions: e.target.checked
                    })
                  }
                  className="w-3 h-3"
                />
                <span>Berechtigungen beibehalten</span>
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={importConfig.merge_tags}
                  onChange={(e) =>
                    setImportConfig({
                      ...importConfig,
                      merge_tags: e.target.checked
                    })
                  }
                  className="w-3 h-3"
                />
                <span>Tags zusammenführen</span>
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={importConfig.overwrite_existing}
                  onChange={(e) =>
                    setImportConfig({
                      ...importConfig,
                      overwrite_existing: e.target.checked
                    })
                  }
                  className="w-3 h-3"
                />
                <span>Vorhandene Dokumente überschreiben</span>
              </label>
            </div>

            {/* Progress */}
            {isImporting && (
              <div className="space-y-1">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${importProgress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-600 text-center">{importProgress}%</p>
              </div>
            )}

            {/* Status */}
            {importStatus === 'completed' && (
              <div className="p-2 bg-green-100 rounded border border-green-300 flex items-center gap-2 text-xs">
                <CheckCircle className="h-4 w-4 text-green-700" />
                <span className="text-green-700">Import erfolgreich abgeschlossen!</span>
              </div>
            )}

            {importStatus === 'failed' && (
              <div className="p-2 bg-red-100 rounded border border-red-300 flex items-center gap-2 text-xs">
                <AlertCircle className="h-4 w-4 text-red-700" />
                <span className="text-red-700">Import fehlgeschlagen</span>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-2 justify-end">
              <Button
                onClick={() => setIsOpen(false)}
                variant="outline"
                className="text-xs h-7"
                disabled={isImporting}
              >
                Abbrechen
              </Button>
              <Button
                onClick={handleImport}
                className="text-xs h-7 bg-green-600 hover:bg-green-700"
                disabled={isImporting || !selectedFile}
              >
                {isImporting ? (
                  <Loader className="h-3 w-3 animate-spin" />
                ) : (
                  <Upload className="h-3 w-3" />
                )}
                Importieren
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}