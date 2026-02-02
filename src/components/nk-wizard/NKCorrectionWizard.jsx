import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ChevronLeft, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function NKCorrectionWizard({ statementId, tenant, onClose, onApply }) {
  const [step, setStep] = useState(0);
  const [correctionData, setCorrectionData] = useState({
    reason: '',
    tenant_message: '',
    corrections: {}
  });
  const [saving, setSaving] = useState(false);

  const steps = [
    { title: 'Grund für Korrektur', field: 'reason' },
    { title: 'Nachricht an Mieter', field: 'tenant_message' },
    { title: 'Änderungen überprüfen', field: 'review' }
  ];

  const handleApply = async () => {
    setSaving(true);
    try {
      const result = await base44.functions.invoke('applyNKTenantCorrection', {
        statement_id: statementId,
        tenant_id: tenant?.id,
        correction_data: correctionData
      });

      toast.success('Korrektur angewendet und Mieter benachrichtigt');
      onApply(result.data);
      onClose();
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Korrektur für {tenant?.first_name} {tenant?.last_name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 0: Grund */}
          {step === 0 && (
            <div>
              <label className="block text-sm font-medium mb-2">Grund für Korrektur *</label>
              <Textarea
                placeholder="z.B. Mieter hat Fehler in Heizstand gemeldet..."
                value={correctionData.reason}
                onChange={(e) => setCorrectionData({ ...correctionData, reason: e.target.value })}
                rows={4}
              />
            </div>
          )}

          {/* Step 1: Nachricht */}
          {step === 1 && (
            <div>
              <label className="block text-sm font-medium mb-2">Nachricht an Mieter</label>
              <Textarea
                placeholder="Diese Nachricht wird dem Mieter zugeschickt..."
                value={correctionData.tenant_message}
                onChange={(e) => setCorrectionData({ ...correctionData, tenant_message: e.target.value })}
                rows={4}
              />
              <p className="text-xs text-gray-500 mt-2">Optional - wenn leer, wird Standard-Vorlage verwendet</p>
            </div>
          )}

          {/* Step 2: Review */}
          {step === 2 && (
            <div className="bg-gray-50 p-4 rounded space-y-2">
              <div>
                <span className="font-medium">Grund:</span>
                <p className="text-sm text-gray-600">{correctionData.reason}</p>
              </div>
              <div>
                <span className="font-medium">Mieter-Nachricht:</span>
                <p className="text-sm text-gray-600">{correctionData.tenant_message || '(Standard-Vorlage)'}</p>
              </div>
              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded text-sm">
                ℹ️ Alle Korrektionen werden im Audit-Log dokumentiert
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between items-center pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setStep(Math.max(0, step - 1))}
              disabled={step === 0}
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Zurück
            </Button>

            <span className="text-sm text-gray-600">
              Schritt {step + 1} von {steps.length}
            </span>

            {step < steps.length - 1 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={
                  (step === 0 && !correctionData.reason) ||
                  (step === 1 && !correctionData.tenant_message)
                }
              >
                Weiter
              </Button>
            ) : (
              <Button onClick={handleApply} disabled={saving}>
                <Send className="w-4 h-4 mr-2" />
                Anwenden
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}