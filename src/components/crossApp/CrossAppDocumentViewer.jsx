import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Download, Share2, Eye, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { trackActivity } from '@/components/services/crossAppIntegration';

export default function CrossAppDocumentViewer({ document, sourceApp, onClose }) {
  const [loading, setLoading] = useState(false);
  const [metadata, setMetadata] = useState(null);

  useEffect(() => {
    trackActivity('document_viewed', document.id, sourceApp);
  }, [document.id, sourceApp]);

  const handleDownload = async () => {
    try {
      setLoading(true);
      const response = await fetch(document.file_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = document.name;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Download gestartet');
    } catch (error) {
      toast.error('Download fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  const getAccessBadgeColor = (level) => {
    return level === 'edit' ? 'bg-green-100' : 
           level === 'comment' ? 'bg-blue-100' : 
           'bg-gray-100';
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>{document.name}</CardTitle>
          <p className="text-sm text-gray-600 mt-2">
            Von: <span className="font-medium">{sourceApp}</span>
          </p>
        </div>
        <Badge className={getAccessBadgeColor(document.access_level)}>
          {document.access_level === 'edit' ? 'Bearbeiten' :
           document.access_level === 'comment' ? 'Kommentieren' :
           'Ansehen'}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        {document.type && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Typ: {document.type}</p>
          </div>
        )}

        {document.description && (
          <p className="text-sm text-gray-700">{document.description}</p>
        )}

        <div className="flex gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            disabled={loading}
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            {loading ? 'Wird heruntergeladen...' : 'Herunterladen'}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="gap-2"
          >
            <Eye className="w-4 h-4" />
            Ansehen
          </Button>
        </div>

        <div className="mt-4 text-xs text-gray-500 border-t pt-4">
          <p>Geteilt am: {new Date(document.shared_at).toLocaleDateString('de-DE')}</p>
          {document.expires_at && (
            <p className="mt-1">
              <AlertCircle className="w-3 h-3 inline mr-1" />
              Verfällt: {new Date(document.expires_at).toLocaleDateString('de-DE')}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}