import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Download, Loader, CheckCircle, AlertCircle, FileArchive } from 'lucide-react';

export default function DocumentExporter({ documentId, documentName, onExportComplete }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState(null);
  const [exportConfig, setExportConfig] = useState({
    include_versions: true,
    include_metadata: true,
    include_permissions: false,
    include_activity_log: false,
    export_format: 'zip'
  });

  const handleExport = async () => {
    setIsExporting(true);
    setExportStatus('processing');
    setExportProgress(0);

    try {
      const response = await base44.functions.invoke('exportDocuments', {
        documentIds: [documentId],
        exportType: 'single',
        ...exportConfig
      });

      if (response.data.success && response.data.export) {
        setExportProgress(100);
        setExportStatus('completed');

        // Auto-download
        if (response.data.export.file_url) {
          const link = document.createElement('a');
          link.href = response.data.export.file_url;
          link.download = `${documentName}-export.${exportConfig.export_format}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }

        if (onExportComplete) {
          onExportComplete(response.data.export);
        }

        setTimeout(() => {
          setIsOpen(false);
          setExportStatus(null);
        }, 2000);
      }
    } catch (error) {
      console.error('Export failed:', error);
      setExportStatus('failed');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="outline"
        className="text-xs h-8"
      >
        <Download className="h-3 w-3 mr-1" />
        Exportieren
      </Button>

      {isOpen && (
        <Card className="mt-2 border-blue-300 bg-blue-50">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-xs flex items-center gap-2">
              <FileArchive className="h-4 w-4" />
              Document Export
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-3">
            {/* Options */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={exportConfig.include_versions}
                  onChange={(e) =>
                    setExportConfig({
                      ...exportConfig,
                      include_versions: e.target.checked
                    })
                  }
                  className="w-3 h-3"
                />
                <span>Versionshistorie einbeziehen</span>
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={exportConfig.include_metadata}
                  onChange={(e) =>
                    setExportConfig({
                      ...exportConfig,
                      include_metadata: e.target.checked
                    })
                  }
                  className="w-3 h-3"
                />
                <span>Metadaten einbeziehen</span>
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={exportConfig.include_permissions}
                  onChange={(e) =>
                    setExportConfig({
                      ...exportConfig,
                      include_permissions: e.target.checked
                    })
                  }
                  className="w-3 h-3"
                />
                <span>Berechtigungen einbeziehen</span>
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={exportConfig.include_activity_log}
                  onChange={(e) =>
                    setExportConfig({
                      ...exportConfig,
                      include_activity_log: e.target.checked
                    })
                  }
                  className="w-3 h-3"
                />
                <span>Aktivitätslog einbeziehen</span>
              </label>
            </div>

            {/* Format */}
            <div>
              <p className="text-xs font-semibold mb-1">Format:</p>
              <select
                value={exportConfig.export_format}
                onChange={(e) =>
                  setExportConfig({ ...exportConfig, export_format: e.target.value })
                }
                className="w-full text-xs border rounded px-2 py-1"
              >
                <option value="zip">ZIP (vollständig)</option>
                <option value="json">JSON (Daten)</option>
                <option value="pdf">PDF</option>
                <option value="csv">CSV</option>
              </select>
            </div>

            {/* Progress */}
            {isExporting && (
              <div className="space-y-1">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-600 text-center">{exportProgress}%</p>
              </div>
            )}

            {/* Status */}
            {exportStatus === 'completed' && (
              <div className="p-2 bg-green-100 rounded border border-green-300 flex items-center gap-2 text-xs">
                <CheckCircle className="h-4 w-4 text-green-700" />
                <span className="text-green-700">Export erfolgreich abgeschlossen!</span>
              </div>
            )}

            {exportStatus === 'failed' && (
              <div className="p-2 bg-red-100 rounded border border-red-300 flex items-center gap-2 text-xs">
                <AlertCircle className="h-4 w-4 text-red-700" />
                <span className="text-red-700">Export fehlgeschlagen</span>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-2 justify-end">
              <Button
                onClick={() => setIsOpen(false)}
                variant="outline"
                className="text-xs h-7"
                disabled={isExporting}
              >
                Abbrechen
              </Button>
              <Button
                onClick={handleExport}
                className="text-xs h-7"
                disabled={isExporting}
              >
                {isExporting ? (
                  <Loader className="h-3 w-3 animate-spin" />
                ) : (
                  <Download className="h-3 w-3" />
                )}
                Exportieren
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}