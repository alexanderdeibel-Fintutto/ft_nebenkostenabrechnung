import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Clock, Archive, Trash2, Shield, AlertTriangle } from 'lucide-react';

export default function DocumentLifecycleManager({ documentId }) {
  const [lifecycle, setLifecycle] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPolicy, setSelectedPolicy] = useState(null);

  useEffect(() => {
    loadData();
  }, [documentId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [lifecycleData, policiesData] = await Promise.all([
        base44.entities.DocumentLifecycle.filter({ document_id: documentId }),
        base44.entities.RetentionPolicy.filter({ is_active: true })
      ]);

      if (lifecycleData && lifecycleData.length > 0) {
        setLifecycle(lifecycleData[0]);
      }
      setPolicies(policiesData || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPolicy = async () => {
    if (!selectedPolicy) {
      alert('Bitte wählen Sie eine Richtlinie');
      return;
    }

    try {
      if (lifecycle) {
        await base44.entities.DocumentLifecycle.update(lifecycle.id, {
          retention_policy_id: selectedPolicy
        });
      } else {
        await base44.entities.DocumentLifecycle.create({
          document_id: documentId,
          created_at: new Date().toISOString(),
          retention_policy_id: selectedPolicy,
          stage: 'active'
        });
      }

      await loadData();
    } catch (error) {
      console.error('Failed to apply policy:', error);
    }
  };

  const handleSetComplianceHold = async (hold) => {
    if (!lifecycle) return;

    try {
      await base44.entities.DocumentLifecycle.update(lifecycle.id, {
        compliance_hold: hold,
        hold_reason: hold ? prompt('Grund für Compliance Hold:') : null
      });

      await loadData();
    } catch (error) {
      console.error('Failed to set compliance hold:', error);
    }
  };

  const getStageColor = (stage) => {
    switch (stage) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'archived':
        return 'bg-blue-100 text-blue-800';
      case 'scheduled_for_deletion':
        return 'bg-orange-100 text-orange-800';
      case 'deleted':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStageIcon = (stage) => {
    switch (stage) {
      case 'active':
        return <Clock className="h-4 w-4" />;
      case 'archived':
        return <Archive className="h-4 w-4" />;
      case 'scheduled_for_deletion':
        return <AlertTriangle className="h-4 w-4" />;
      case 'deleted':
        return <Trash2 className="h-4 w-4" />;
      default:
        return null;
    }
  };

  if (loading) return <p className="text-xs text-gray-600">Lade Lebenszyklus...</p>;

  return (
    <div className="space-y-3">
      {/* Current Status */}
      {lifecycle && (
        <Card className="border-blue-300 bg-blue-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Dokumentenstatus
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge className={`${getStageColor(lifecycle.stage)} text-xs`}>
                {getStageIcon(lifecycle.stage)}
                <span className="ml-1 capitalize">{lifecycle.stage.replace(/_/g, ' ')}</span>
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-gray-600">Erstellt</p>
                <p className="font-semibold">
                  {new Date(lifecycle.created_at).toLocaleDateString('de-DE')}
                </p>
              </div>
              {lifecycle.last_accessed_at && (
                <div>
                  <p className="text-gray-600">Letzter Zugriff</p>
                  <p className="font-semibold">
                    {new Date(lifecycle.last_accessed_at).toLocaleDateString('de-DE')}
                  </p>
                </div>
              )}
            </div>

            {lifecycle.inactive_days > 0 && (
              <div className="p-2 bg-orange-100 rounded text-xs text-orange-800">
                Inaktiv seit {lifecycle.inactive_days} Tagen
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Compliance Hold */}
      {lifecycle && (
        <Card className={lifecycle.compliance_hold ? 'border-red-300 bg-red-50' : ''}>
          <CardContent className="p-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className={`h-4 w-4 ${lifecycle.compliance_hold ? 'text-red-600' : 'text-gray-400'}`} />
                <span className="text-xs font-semibold">Compliance Hold</span>
              </div>
              <Button
                onClick={() => handleSetComplianceHold(!lifecycle.compliance_hold)}
                variant={lifecycle.compliance_hold ? 'destructive' : 'outline'}
                size="sm"
                className="text-xs h-6"
              >
                {lifecycle.compliance_hold ? 'Aufheben' : 'Aktivieren'}
              </Button>
            </div>
            {lifecycle.compliance_hold && lifecycle.hold_reason && (
              <p className="text-xs text-red-700 mt-1">Grund: {lifecycle.hold_reason}</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Apply Retention Policy */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Aufbewahrungsrichtlinie</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <select
            value={selectedPolicy || ''}
            onChange={(e) => setSelectedPolicy(e.target.value)}
            className="w-full p-2 border rounded text-xs"
          >
            <option value="">Wählen Sie eine Richtlinie...</option>
            {policies.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} - {p.retention_period_days} {p.retention_period_type === 'days' ? 'Tage' : p.retention_period_type === 'months' ? 'Monate' : 'Jahre'}
              </option>
            ))}
          </select>

          <Button
            onClick={handleApplyPolicy}
            disabled={!selectedPolicy}
            className="w-full text-xs h-7"
          >
            Richtlinie anwenden
          </Button>

          {lifecycle?.retention_policy_id && (
            <div className="p-2 bg-green-50 rounded border border-green-200 text-xs">
              <p className="text-green-800 font-semibold">✓ Richtlinie angewendet</p>
              {lifecycle.lifecycle_notes && (
                <p className="text-green-700 mt-1">{lifecycle.lifecycle_notes}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Policies Info */}
      {policies.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Verfügbare Richtlinien</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {policies.slice(0, 5).map((p) => (
                <div key={p.id} className="p-1.5 bg-gray-50 rounded text-xs">
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-gray-600">{p.description}</p>
                  <div className="flex gap-1 mt-1 flex-wrap">
                    <Badge variant="outline" className="text-xs">
                      {p.retention_period_days} {p.retention_period_type}
                    </Badge>
                    <Badge variant="outline" className="text-xs capitalize">
                      {p.final_action.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}