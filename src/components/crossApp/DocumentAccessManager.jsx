import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function DocumentAccessManager({ documentId }) {
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadShares();
  }, [documentId]);

  const loadShares = async () => {
    try {
      setLoading(true);
      const result = await base44.functions.invoke('listSharedDocuments', {
        documentId
      });

      if (result.data.success) {
        setShares(result.data.shares || []);
      }
    } catch (error) {
      toast.error('Fehler beim Laden der Freigaben');
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (shareId) => {
    try {
      const result = await base44.functions.invoke('revokeDocumentShare', {
        shareId
      });

      if (result.data.success) {
        toast.success('Freigabe widerrufen');
        loadShares();
      } else {
        toast.error(result.data.reason || 'Fehler beim Widerrufen');
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const getStatusBadge = (share) => {
    if (share.status === 'expired') {
      return <Badge className="bg-gray-100">Abgelaufen</Badge>;
    }

    if (share.expires_at) {
      const daysLeft = Math.ceil(
        (new Date(share.expires_at) - new Date()) / (1000 * 60 * 60 * 24)
      );
      if (daysLeft <= 7) {
        return (
          <Badge className="bg-orange-100 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {daysLeft}d
          </Badge>
        );
      }
    }

    return <Badge className="bg-green-100 flex items-center gap-1">
      <CheckCircle2 className="w-3 h-3" />
      Aktiv
    </Badge>;
  };

  const getAccessLevelColor = (level) => {
    return level === 'edit' ? 'bg-red-100' :
           level === 'comment' ? 'bg-yellow-100' :
           'bg-blue-100';
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-gray-500">Wird geladen...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Zugriff verwalten</CardTitle>
      </CardHeader>
      <CardContent>
        {shares.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <p>Dieses Dokument wurde nicht geteilt</p>
          </div>
        ) : (
          <div className="space-y-3">
            {shares.map(share => (
              <div
                key={share.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-sm">{share.target_user_email}</p>
                    <Badge className={getAccessLevelColor(share.access_level)}>
                      {share.access_level === 'edit' ? 'Bearbeiten' :
                       share.access_level === 'comment' ? 'Kommentieren' :
                       'Ansehen'}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600">
                    {share.target_app && `In: ${share.target_app}`}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Geteilt: {new Date(share.shared_at).toLocaleDateString('de-DE')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {getStatusBadge(share)}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRevoke(share.id)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}