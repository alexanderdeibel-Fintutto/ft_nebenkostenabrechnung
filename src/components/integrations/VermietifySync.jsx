import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Loader2, CheckCircle, AlertTriangle, Link as LinkIcon } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import PricingCheckout from '@/components/nk-wizard/PricingCheckout';

export default function VermietifySync({ statements = [] }) {
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState({});

  const handleSync = async (statementId) => {
    setSyncing(true);
    try {
      const response = await base44.functions.invoke('syncToVermietify', {
        statement_id: statementId,
        sync_type: 'full'
      });

      setSyncStatus(prev => ({
        ...prev,
        [statementId]: { success: true, timestamp: new Date().toLocaleString('de-DE') }
      }));

      toast.success('Zu Vermietify synchronisiert!');
    } catch (error) {
      toast.error('Sync fehler: ' + error.message);
      setSyncStatus(prev => ({
        ...prev,
        [statementId]: { success: false, error: error.message }
      }));
    } finally {
      setSyncing(false);
    }
  };

  const handleSyncAll = async () => {
    if (statements.length === 0) {
      toast.error('Keine Abrechnungen zum Synchronisieren');
      return;
    }

    setSyncing(true);
    let successCount = 0;

    try {
      for (const stmt of statements) {
        try {
          await base44.functions.invoke('syncToVermietify', {
            statement_id: stmt.id,
            sync_type: 'full'
          });
          successCount++;
          setSyncStatus(prev => ({
            ...prev,
            [stmt.id]: { success: true, timestamp: new Date().toLocaleString('de-DE') }
          }));
        } catch (err) {
          console.error(`Sync failed for ${stmt.id}:`, err);
        }
      }

      toast.success(`${successCount}/${statements.length} Abrechnungen synchronisiert`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <PricingCheckout feature="vermietify_sync">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-bold flex items-center gap-2">
            <LinkIcon className="w-5 h-5 text-purple-600" />
            Vermietify Integration
          </h3>
          <p className="text-sm text-gray-600 mt-1">Synchronisiere Abrechnungsdaten automatisch mit Vermietify</p>
        </div>

        {/* Info Card */}
        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="p-4">
            <h4 className="font-semibold mb-2">🔄 Automatische Synchronisation</h4>
            <p className="text-sm text-purple-800 mb-3">
              Alle NK-Abrechnungen werden direkt in Vermietify übertragen:
            </p>
            <ul className="text-sm text-purple-800 space-y-1 list-disc list-inside">
              <li>Mieter-Daten aktualisieren</li>
              <li>Zahlungsergebnisse speichern</li>
              <li>Historische Daten archivieren</li>
              <li>Cross-App Reporting aktivieren</li>
            </ul>
          </CardContent>
        </Card>

        {/* Statements to Sync */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold">Abrechnungen ({statements.length})</h4>
              <Button
                onClick={handleSyncAll}
                disabled={syncing || statements.length === 0}
                className="gap-2"
              >
                {syncing && <Loader2 className="w-4 h-4 animate-spin" />}
                Alle synchronisieren
              </Button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {statements.map(stmt => {
                const status = syncStatus[stmt.id];
                return (
                  <div
                    key={stmt.id}
                    className="p-3 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-between"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-sm">{stmt.property_id}</div>
                      <div className="text-xs text-gray-600">
                        {stmt.period_start} - {stmt.period_end}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {status?.success ? (
                        <div className="flex items-center gap-1 text-green-600">
                          <CheckCircle className="w-4 h-4" />
                          <span className="text-xs">{status.timestamp}</span>
                        </div>
                      ) : status?.error ? (
                        <div className="flex items-center gap-1 text-red-600">
                          <AlertTriangle className="w-4 h-4" />
                          <span className="text-xs">Fehler</span>
                        </div>
                      ) : (
                        <Badge variant="outline">Bereit</Badge>
                      )}

                      <Button
                        size="sm"
                        onClick={() => handleSync(stmt.id)}
                        disabled={syncing}
                        variant={status?.success ? 'outline' : 'default'}
                      >
                        {syncing ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : status?.success ? (
                          '✓ Synced'
                        ) : (
                          'Sync'
                        )}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Alert>
          <AlertDescription className="text-sm">
            <strong>Info:</strong> Synchronisation erfolgt verschlüsselt über die sichere FinTuttO API. Die Daten werden täglich automatisch abgeglichen.
          </AlertDescription>
        </Alert>
      </div>
    </PricingCheckout>
  );
}