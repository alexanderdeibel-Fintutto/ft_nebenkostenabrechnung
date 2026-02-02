import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { bulkSyncDocuments } from '@/components/services/crossAppIntegration';

const AVAILABLE_APPS = [
  { id: 'vermietify', name: 'Vermietify', color: 'bg-blue-100' },
  { id: 'mieterapp', name: 'Mieterapp', color: 'bg-green-100' },
  { id: 'hausmeisterpro', name: 'Hausmeister Pro', color: 'bg-purple-100' },
  { id: 'stb_connect', name: 'Steuerberater Connect', color: 'bg-orange-100' }
];

export default function CrossAppSyncPanel({ documents, onSyncComplete }) {
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [selectedApps, setSelectedApps] = useState([]);
  const [accessLevel, setAccessLevel] = useState('view');
  const [loading, setLoading] = useState(false);
  const [syncResult, setSyncResult] = useState(null);

  const handleDocumentToggle = (docId) => {
    setSelectedDocs(prev =>
      prev.includes(docId) ? prev.filter(id => id !== docId) : [...prev, docId]
    );
  };

  const handleAppToggle = (appId) => {
    setSelectedApps(prev =>
      prev.includes(appId) ? prev.filter(id => id !== appId) : [...prev, appId]
    );
  };

  const handleSync = async () => {
    if (!selectedDocs.length || !selectedApps.length) {
      toast.error('Bitte Dokumente und Ziel-Apps auswählen');
      return;
    }

    setLoading(true);
    try {
      const result = await bulkSyncDocuments(selectedDocs, selectedApps, accessLevel);
      setSyncResult(result);

      if (result.success || result.successful.length > 0) {
        toast.success(`${result.successful.length} Syncs gestartet`);
        onSyncComplete?.(result);
      } else {
        toast.error(`Fehler bei ${result.failed.length} Syncs`);
      }

      setSelectedDocs([]);
      setSelectedApps([]);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Dokumente zu anderen Apps synchronisieren</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Dokumente auswählen */}
          <div>
            <h3 className="font-semibold mb-3">Zu synchronisierende Dokumente</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto border rounded-lg p-3">
              {documents.length === 0 ? (
                <p className="text-sm text-gray-500">Keine Dokumente verfügbar</p>
              ) : (
                documents.map(doc => (
                  <div key={doc.id} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded">
                    <Checkbox
                      checked={selectedDocs.includes(doc.id)}
                      onCheckedChange={() => handleDocumentToggle(doc.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{doc.name}</p>
                      <p className="text-xs text-gray-500">{doc.document_type}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {selectedDocs.length} von {documents.length} ausgewählt
            </p>
          </div>

          {/* Ziel-Apps */}
          <div>
            <h3 className="font-semibold mb-3">Ziel-Apps</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {AVAILABLE_APPS.map(app => (
                <div
                  key={app.id}
                  onClick={() => handleAppToggle(app.id)}
                  className={`p-3 rounded-lg cursor-pointer border-2 transition-all ${
                    selectedApps.includes(app.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedApps.includes(app.id)}
                      onCheckedChange={() => handleAppToggle(app.id)}
                    />
                    <span className={`inline-block w-2 h-2 rounded-full ${app.color}`}></span>
                    <span className="font-medium text-sm">{app.name}</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {selectedApps.length} von {AVAILABLE_APPS.length} ausgewählt
            </p>
          </div>

          {/* Zugriffslevel */}
          <div>
            <h3 className="font-semibold mb-3">Zugriffslevel</h3>
            <Select value={accessLevel} onValueChange={setAccessLevel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="view">Nur Ansicht</SelectItem>
                <SelectItem value="comment">Mit Kommentaren</SelectItem>
                <SelectItem value="edit">Bearbeitung</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-600 mt-2">
              Bestimmt, was Nutzer in anderen Apps mit dem Dokument machen können
            </p>
          </div>

          {/* Sync Ergebnis */}
          {syncResult && (
            <div className={`p-3 rounded-lg border ${
              syncResult.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-start gap-2">
                {syncResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                )}
                <div>
                  <p className="font-medium text-sm">{syncResult.summary}</p>
                  {syncResult.failed.length > 0 && (
                    <p className="text-xs text-red-600 mt-1">
                      {syncResult.failed.length} Fehler während Sync
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-2 pt-4 border-t">
            <Button
              onClick={handleSync}
              disabled={loading || !selectedDocs.length || !selectedApps.length}
              className="gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Synchronisiere...' : 'Jetzt synchronisieren'}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedDocs([]);
                setSelectedApps([]);
                setSyncResult(null);
              }}
            >
              Zurücksetzen
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}