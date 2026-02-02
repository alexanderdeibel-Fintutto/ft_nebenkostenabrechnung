import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function NKPreSendSanity({ statementId, onCanSend }) {
  const [checks, setChecks] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    runChecks();
  }, [statementId]);

  const runChecks = async () => {
    try {
      const result = await base44.functions.invoke('generateNKPreSendChecks', {
        statement_id: statementId
      });
      setChecks(result.data);
      onCanSend?.(result.data.ready_for_send);
    } catch (err) {
      toast.error('Fehler beim Prüfen');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-4 text-sm">Prüfe Abrechnung...</div>;
  if (!checks) return null;

  return (
    <Card className={checks.can_send ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Vor-Versand Prüfung</span>
          {checks.can_send ? (
            <CheckCircle className="w-5 h-5 text-green-600" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600" />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {checks.issues?.length > 0 && (
          <div>
            <div className="font-medium text-red-700 mb-2">❌ Fehler (Versand blockiert):</div>
            {checks.issues.map((issue, idx) => (
              <div key={idx} className="text-sm text-red-700 mb-1 flex gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {issue}
              </div>
            ))}
          </div>
        )}

        {checks.warnings?.length > 0 && (
          <div>
            <div className="font-medium text-amber-700 mb-2">⚠️ Warnungen:</div>
            {checks.warnings.map((warning, idx) => (
              <div key={idx} className="text-sm text-amber-700 mb-1 flex gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {warning}
              </div>
            ))}
          </div>
        )}

        {checks.can_send && checks.warnings?.length === 0 && (
          <div className="flex items-center gap-2 text-green-700 font-medium">
            <CheckCircle className="w-5 h-5" />
            Alle Prüfungen bestanden! Bereit zum Versand.
          </div>
        )}

        <Button
          onClick={runChecks}
          variant="outline"
          className="w-full mt-2"
        >
          Erneut prüfen
        </Button>
      </CardContent>
    </Card>
  );
}