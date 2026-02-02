import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Clock, AlertCircle, XCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function SyncHistoryPanel({ userId = null, limit = 10 }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
    // Refresh every 5 seconds
    const interval = setInterval(loadHistory, 5000);
    return () => clearInterval(interval);
  }, [userId]);

  const loadHistory = async () => {
    try {
      const result = await base44.functions.invoke('getUserContextAcrossApps', {});

      if (result.data.success && result.data.syncHistory) {
        setHistory(result.data.syncHistory.slice(0, limit));
      }
    } catch (error) {
      console.error('Load history error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'in_progress':
        return <Clock className="w-5 h-5 text-blue-600 animate-spin" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      completed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Fertig' },
      in_progress: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Läuft...' },
      failed: { bg: 'bg-red-100', text: 'text-red-800', label: 'Fehler' },
      pending: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Ausstehend' }
    };
    const config = configs[status] || configs.pending;
    return <Badge className={`${config.bg} ${config.text}`}>{config.label}</Badge>;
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
        <CardTitle>Synchronisierungsverlauf</CardTitle>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>Keine Synchronisierungen vorhanden</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map(sync => (
              <div
                key={sync.id}
                className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="mt-1">
                  {getStatusIcon(sync.sync_status)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-sm truncate">
                      {sync.document_id}
                    </p>
                    {getStatusBadge(sync.sync_status)}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-2">
                    <p>Von: <span className="font-medium">{sync.source_app}</span></p>
                    <p>Nach: <span className="font-medium">{sync.target_app}</span></p>
                  </div>

                  <p className="text-xs text-gray-500">
                    {new Date(sync.synced_at || sync.created_at).toLocaleString('de-DE')}
                  </p>

                  {sync.error_message && (
                    <p className="text-xs text-red-600 mt-1 p-2 bg-red-50 rounded">
                      {sync.error_message}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}