import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Database, AlertCircle, CheckCircle2, Loader2, PlayCircle, Eye } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

const ENTITY_TYPES = [
  { id: 'Property', label: 'Objekte (Property → buildings)', icon: '🏢' },
  { id: 'Unit', label: 'Einheiten (Unit → units)', icon: '🚪' },
  { id: 'Tenant', label: 'Mieter (Tenant → tenants)', icon: '👥' },
  { id: 'LeaseContract', label: 'Mietverträge (LeaseContract → lease_contracts)', icon: '📄' }
];

export default function SupabaseMigrationPanel() {
  const [selectedEntity, setSelectedEntity] = useState('Property');
  const [mode, setMode] = useState('dry-run');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [entityCounts, setEntityCounts] = useState({});

  React.useEffect(() => {
    loadEntityCounts();
  }, []);

  const loadEntityCounts = async () => {
    const counts = {};
    for (const entity of ENTITY_TYPES) {
      try {
        const items = await base44.entities[entity.id].list();
        counts[entity.id] = {
          total: items.length,
          synced: items.filter(i => i.synced_to_supabase).length,
          pending: items.filter(i => !i.synced_to_supabase).length
        };
      } catch (error) {
        counts[entity.id] = { total: 0, synced: 0, pending: 0 };
      }
    }
    setEntityCounts(counts);
  };

  const handleMigrate = async () => {
    if (mode === 'execute' && !confirm(
      `WARNUNG: Dies wird ${entityCounts[selectedEntity]?.pending || 0} ${selectedEntity}-Einträge zu Supabase migrieren.\n\nFortfahren?`
    )) {
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await base44.functions.invoke('migrateToSupabase', {
        entityType: selectedEntity,
        mode
      });

      setResult(response.data);

      if (response.data.success) {
        if (mode === 'dry-run') {
          toast.success('Dry-Run erfolgreich', {
            description: `${response.data.total} Einträge gefunden`
          });
        } else {
          toast.success('Migration abgeschlossen', {
            description: response.data.summary
          });
          await loadEntityCounts();
        }
      } else {
        toast.error('Migration fehlgeschlagen');
      }
    } catch (error) {
      toast.error('Fehler bei Migration', {
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Supabase-Migration Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {ENTITY_TYPES.map(entity => {
              const count = entityCounts[entity.id] || { total: 0, synced: 0, pending: 0 };
              const progress = count.total > 0 ? Math.round((count.synced / count.total) * 100) : 0;

              return (
                <div key={entity.id} className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{entity.icon}</span>
                    <div className="text-sm font-medium">{entity.label.split(' ')[0]}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Gesamt:</span>
                      <span className="font-semibold">{count.total}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-green-600">Synchronisiert:</span>
                      <span className="font-semibold text-green-700">{count.synced}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-orange-600">Ausstehend:</span>
                      <span className="font-semibold text-orange-700">{count.pending}</span>
                    </div>
                    <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-500 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Migration Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Migration durchführen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>
              <strong>Reihenfolge beachten:</strong> Migriere zuerst Property, dann Unit, dann Tenant, dann LeaseContract.
              Die Abhängigkeiten müssen eingehalten werden.
            </AlertDescription>
          </Alert>

          {/* Entity Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Zu migrierende Entity</label>
            <Select value={selectedEntity} onValueChange={setSelectedEntity}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ENTITY_TYPES.map(entity => (
                  <SelectItem key={entity.id} value={entity.id}>
                    <div className="flex items-center gap-2">
                      <span>{entity.icon}</span>
                      <span>{entity.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {entityCounts[selectedEntity] && (
              <p className="text-sm text-gray-600 mt-2">
                {entityCounts[selectedEntity].pending} Einträge ausstehend
              </p>
            )}
          </div>

          {/* Mode Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Modus</label>
            <div className="flex gap-3">
              <Button
                variant={mode === 'dry-run' ? 'default' : 'outline'}
                onClick={() => setMode('dry-run')}
                className="flex-1 gap-2"
              >
                <Eye className="w-4 h-4" />
                Dry-Run (Vorschau)
              </Button>
              <Button
                variant={mode === 'execute' ? 'default' : 'outline'}
                onClick={() => setMode('execute')}
                className="flex-1 gap-2"
              >
                <PlayCircle className="w-4 h-4" />
                Execute (Ausführen)
              </Button>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              {mode === 'dry-run' 
                ? 'Prüft die Migration ohne Änderungen vorzunehmen'
                : 'Führt die Migration tatsächlich durch und schreibt in Supabase'
              }
            </p>
          </div>

          {/* Execute Button */}
          <Button
            onClick={handleMigrate}
            disabled={loading || entityCounts[selectedEntity]?.pending === 0}
            className="w-full gap-2"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Migration läuft...
              </>
            ) : (
              <>
                <Database className="w-4 h-4" />
                {mode === 'dry-run' ? 'Dry-Run starten' : 'Migration ausführen'}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {result.success ? (
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600" />
              )}
              Migrations-Ergebnis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded">
                <div className="text-2xl font-bold text-blue-700">{result.total}</div>
                <div className="text-xs text-gray-600">Gesamt</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded">
                <div className="text-2xl font-bold text-green-700">{result.migrated}</div>
                <div className="text-xs text-gray-600">Migriert</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded">
                <div className="text-2xl font-bold text-gray-700">{result.skipped}</div>
                <div className="text-xs text-gray-600">Übersprungen</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded">
                <div className="text-2xl font-bold text-red-700">{result.failed}</div>
                <div className="text-xs text-gray-600">Fehler</div>
              </div>
            </div>

            {result.summary && (
              <Alert>
                <AlertDescription>{result.summary}</AlertDescription>
              </Alert>
            )}

            {result.entities && result.entities.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Migrierte Einträge:</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {result.entities.map((entity, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                      <span className="truncate flex-1">{entity.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">ID: {entity.supabase_id?.slice(0, 8)}...</Badge>
                        {entity.building_id && (
                          <Badge variant="outline">Building: {entity.building_id.slice(0, 8)}...</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.errors && result.errors.length > 0 && (
              <div>
                <h4 className="font-medium mb-2 text-red-600">Fehler:</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {result.errors.map((error, idx) => (
                    <div key={idx} className="p-2 bg-red-50 border border-red-200 rounded text-sm">
                      <div className="font-medium">Entity ID: {error.entity_id}</div>
                      <div className="text-red-700 text-xs">{error.error}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}