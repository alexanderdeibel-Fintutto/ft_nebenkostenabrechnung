import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Share2, X, Building2, Clock, Users, CheckCircle 
} from 'lucide-react';
import { 
  shareDocumentToApp, 
  loadSharedDocuments,
  revokeDocumentShare,
  getAvailableApps,
  getAppLabel,
  getAccessLevelLabel
} from '../services/documentSharing';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

export default function DocumentSharingManager({ documentId, currentApp, onShareComplete }) {
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [selectedApp, setSelectedApp] = useState('');
  const [accessLevel, setAccessLevel] = useState('view');
  const availableApps = getAvailableApps(currentApp);

  useEffect(() => {
    loadShares();
  }, [documentId]);

  const loadShares = async () => {
    setLoading(true);
    const result = await loadSharedDocuments();
    if (result.success) {
      const docShares = result.shares?.filter(s => s.document_id === documentId) || [];
      setShares(docShares);
    }
    setLoading(false);
  };

  const handleShare = async () => {
    if (!selectedApp) {
      toast.error('Bitte App wählen');
      return;
    }

    setSharing(true);
    const result = await shareDocumentToApp(documentId, selectedApp, accessLevel);
    
    if (result.success) {
      toast.success(result.message);
      setSelectedApp('');
      setAccessLevel('view');
      loadShares();
      onShareComplete?.();
    } else {
      toast.error('Fehler beim Teilen: ' + result.error);
    }
    setSharing(false);
  };

  const handleRevoke = async (shareId) => {
    if (!confirm('Freigabe wirklich widerrufen?')) return;

    const result = await revokeDocumentShare(shareId, documentId);
    if (result.success) {
      toast.success('Freigabe widerrufen');
      loadShares();
    } else {
      toast.error('Fehler: ' + result.error);
    }
  };

  return (
    <Card className="border-indigo-100">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share2 className="w-5 h-5 text-indigo-600" />
          Mit anderen Apps teilen
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Freigabe-Form */}
        <div className="bg-indigo-50 rounded-lg p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Ziel-App
              </label>
              <Select value={selectedApp} onValueChange={setSelectedApp}>
                <SelectTrigger>
                  <SelectValue placeholder="App wählen..." />
                </SelectTrigger>
                <SelectContent>
                  {availableApps.map(app => (
                    <SelectItem key={app.id} value={app.id}>
                      {app.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Zugriffslevel
              </label>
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
            </div>

            <div className="flex items-end">
              <Button
                onClick={handleShare}
                disabled={!selectedApp || sharing}
                className="w-full bg-indigo-600 hover:bg-indigo-700"
              >
                {sharing ? 'Wird geteilt...' : 'Teilen'}
              </Button>
            </div>
          </div>
        </div>

        {/* Geteilte Apps */}
        {shares.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Freigegeben für ({shares.length})
            </p>
            <div className="space-y-2">
              {shares.map(share => (
                <div 
                  key={share.id}
                  className="flex items-center justify-between bg-gray-50 rounded-lg p-3 border border-gray-200"
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="font-medium text-sm text-gray-900">
                        {getAppLabel(share.target_app)}
                      </p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(new Date(share.shared_at), { 
                          locale: de,
                          addSuffix: true 
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {getAccessLevelLabel(share.access_level)}
                    </Badge>
                    <Button
                      onClick={() => handleRevoke(share.id)}
                      size="sm"
                      variant="ghost"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <Users className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">Noch nicht mit anderen Apps geteilt</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}