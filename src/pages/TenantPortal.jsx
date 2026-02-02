import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { FileText, MessageSquare, CheckCircle, AlertCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function TenantPortal() {
  const { statementId, tenantId } = useParams();
  const [statement, setStatement] = useState(null);
  const [result, setResult] = useState(null);
  const [objection, setObjection] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [statementId, tenantId]);

  const loadData = async () => {
    try {
      // Lade Abrechnung und Mieter-Ergebnis
      const stmtData = await base44.entities.OperatingCostStatement.get(statementId);
      setStatement(stmtData);

      const resultData = await base44.entities.OperatingCostTenantResult.filter({
        statement_id: statementId,
        tenant_id: tenantId
      });

      if (resultData.length > 0) {
        setResult(resultData[0]);
      }
    } catch (err) {
      console.error(err);
      toast.error('Daten konnten nicht geladen werden');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitObjection = async () => {
    if (!objection.trim()) {
      toast.error('Bitte Einspruch eingeben');
      return;
    }

    setSubmitting(true);
    try {
      await base44.functions.invoke('submitTenantObjection', {
        statement_id: statementId,
        tenant_id: tenantId,
        objection_text: objection
      });

      toast.success('Einspruch eingereicht. Sie werden bald kontaktiert.');
      setObjection('');
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-8">Lade Abrechnung...</div>;
  if (!statement || !result) return <div className="text-center py-8">Abrechnung nicht gefunden</div>;

  const costDetails = result.cost_details ? JSON.parse(result.cost_details) : {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Ihre Nebenkostenabrechnung</h1>
          <p className="text-gray-600">
            Abrechnungszeitraum: {statement.period_start} bis {statement.period_end}
          </p>
        </div>

        {/* Ergebnis */}
        <Card>
          <CardHeader>
            <CardTitle>Ihre Abrechnung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded">
                <div className="text-sm text-gray-600">Gesamtkosten</div>
                <div className="text-2xl font-bold text-purple-600">
                  {result.total_costs?.toFixed(2)} €
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <div className="text-sm text-gray-600">Ihre Vorauszahlungen</div>
                <div className="text-2xl font-bold text-blue-600">
                  -{result.total_prepayments?.toFixed(2)} €
                </div>
              </div>
            </div>

            {result.result > 0 ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-800 font-semibold mb-1">
                  <AlertCircle className="w-5 h-5" />
                  Nachzahlung fällig
                </div>
                <div className="text-3xl font-bold text-red-600">{result.result.toFixed(2)} €</div>
                <p className="text-sm text-red-700 mt-2">Bitte überweisen Sie bis zum 15. des Folgemonats</p>
              </div>
            ) : (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 text-green-800 font-semibold mb-1">
                  <CheckCircle className="w-5 h-5" />
                  Guthaben
                </div>
                <div className="text-3xl font-bold text-green-600">{Math.abs(result.result).toFixed(2)} €</div>
                <p className="text-sm text-green-700 mt-2">Dieses Guthaben wird mit der nächsten Abrechnung verrechnet</p>
              </div>
            )}

            {result.suggested_new_prepayment > 0 && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded text-sm">
                <strong>Empfohlene neue Vorauszahlung:</strong> {result.suggested_new_prepayment.toFixed(2)} €/Monat
              </div>
            )}
          </CardContent>
        </Card>

        {/* Kostenaufschlüsselung */}
        <Card>
          <CardHeader>
            <CardTitle>Kostenaufschlüsselung</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(costDetails).map(([name, details]) => (
                <div key={name} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                  <span>{name}</span>
                  <span className="font-semibold">{details.amount?.toFixed(2) || 0} €</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Einspruch */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Einspruch einreichen
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600">
              Wenn Sie Fragen haben oder mit der Abrechnung nicht einverstanden sind, können Sie hier einen Einspruch einreichen.
            </p>
            <Textarea
              placeholder="Beschreiben Sie hier Ihre Bedenken oder Fragen..."
              value={objection}
              onChange={(e) => setObjection(e.target.value)}
              rows={4}
            />
            <Button
              onClick={handleSubmitObjection}
              disabled={submitting}
              className="w-full"
            >
              Einspruch einreichen
            </Button>
          </CardContent>
        </Card>

        {/* Download */}
        <div className="text-center">
          <Button variant="outline" className="gap-2">
            <FileText className="w-4 h-4" />
            PDF herunterladen
          </Button>
        </div>
      </div>
    </div>
  );
}