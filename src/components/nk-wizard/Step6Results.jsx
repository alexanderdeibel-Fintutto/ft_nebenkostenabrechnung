import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Loader } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { supabase } from '@/components/services/supabaseClient';
import VacancyPeriodManager from '../vacancy/VacancyPeriodManager';
import PaymentInstallmentPlanner from '../installment/PaymentInstallmentPlanner';
import PricingCheckout from './PricingCheckout';

export default function Step6Results({ data, onDataChange, onNext, onBack, onSaveDraft, isSaving }) {
  const [results, setResults] = useState(null);

  const calculateMutation = useMutation({
    mutationFn: async () => {
      const response = await base44.functions.invoke('calculateOperatingCosts', {
        statement_id: data.statement_id
      });
      return response.data;
    },
    onSuccess: async (result) => {
      // Reload tenant results from Supabase
      const { data: tenantResults } = await supabase
        .from('operating_cost_tenant_results')
        .select('*')
        .eq('statement_id', data.statement_id);
      
      setResults({ ...result, tenant_results: tenantResults });
      onDataChange({ calculation_results: result });
      toast.success('Berechnung abgeschlossen');
    },
    onError: (error) => {
      toast.error(`Berechnung fehlgeschlagen: ${error.message}`);
    }
  });

  const handleCalculate = () => {
    if (!data.property_id || !data.period_start) {
      toast.error('Nicht alle erforderlichen Daten vorhanden');
      return;
    }
    calculateMutation.mutate();
  };

  const handleNext = () => {
    if (!results) {
      toast.error('Bitte führe zuerst die Berechnung durch');
      return;
    }
    onNext();
  };

  if (!results) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-purple-600" />
            Schritt 6: Berechnung
          </h2>
          <p className="text-gray-600 mt-1">Berechne die Nebenkostenabrechnung für alle Mieter</p>
        </div>

        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-gray-600 mb-6">
              Alle Eingaben sind vollständig. Die Berechnung wird jetzt durchgeführt...
            </p>
            <Button size="lg" onClick={handleCalculate} disabled={calculateMutation.isPending}>
              {calculateMutation.isPending ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Berechne...
                </>
              ) : (
                'Berechnung starten'
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="flex justify-between pt-4">
          <div className="flex gap-2">
            <Button variant="outline" onClick={onBack}>
              ← Zurück
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Results View
   return (
     <div className="space-y-6">
       <div>
         <h2 className="text-2xl font-bold flex items-center gap-2">
           <BarChart3 className="w-6 h-6 text-purple-600" />
           Schritt 6: Ergebnisse & Optionen
         </h2>
         <p className="text-gray-600 mt-1">Abrechnung für {results.tenant_results.length} Mieter/Einheiten</p>
       </div>

       {/* Summary Card */}
       <Card className="border-purple-200 bg-purple-50">
        <CardContent className="p-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {results.totals.total_costs.toFixed(2)}
              </div>
              <div className="text-sm text-gray-600">EUR Gesamtkosten</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-amber-600">
                {results.totals.total_prepayments.toFixed(2)}
              </div>
              <div className="text-sm text-gray-600">EUR Vorauszahlungen</div>
            </div>
            <div className="text-center">
              <div className={`text-3xl font-bold ${results.totals.total_result > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {results.totals.total_result.toFixed(2)}
              </div>
              <div className="text-sm text-gray-600">EUR Gesamtergebnis</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vacancy & Installment Options - Premium Correction Mode */}
      <PricingCheckout feature="correction_mode">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <VacancyPeriodManager
            units={data.selected_units || []}
            onVacancyChange={(vacancies) => onDataChange({ vacancies })}
          />
          <PaymentInstallmentPlanner results={results.tenant_results} />
        </div>
      </PricingCheckout>

      {/* Results per Tenant */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {results.tenant_results.map((result, idx) => (
          <Card key={idx}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-semibold">
                    {result.is_vacancy ? 'Leerstand' : `Mieter${result.tenant_id ? ' ID: ' + result.tenant_id : ''}`}
                  </div>
                  <div className="text-sm text-gray-600">
                    {result.effective_start} - {result.effective_end} ({result.days_in_period} Tage)
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-lg font-semibold">
                    {result.total_costs.toFixed(2)} EUR
                  </div>
                  <div className="text-sm text-gray-600">
                    - {result.total_prepayments.toFixed(2)} EUR
                  </div>
                  <Badge
                    variant={result.result > 0 ? 'destructive' : 'success'}
                    className="mt-1"
                  >
                    {result.result > 0 ? '+' : ''}{result.result.toFixed(2)} EUR
                  </Badge>
                </div>
              </div>

              {/* Cost Details (Expandable) */}
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer text-gray-600 hover:text-gray-900">
                  Kostenaufschlüsselung anzeigen
                </summary>
                <div className="mt-2 p-2 bg-gray-50 rounded text-xs space-y-1">
                  {result.cost_details.map((cost, cidx) => (
                    <div key={cidx} className="flex justify-between">
                      <span>{cost.category}</span>
                      <span className="font-semibold">{cost.allocated_amount.toFixed(2)} EUR</span>
                    </div>
                  ))}
                </div>
              </details>

              {!result.is_vacancy && (
                <div className="mt-3 pt-3 border-t text-sm">
                  <div className="flex justify-between">
                    <span>Empfohlene neue VZ:</span>
                    <span className="font-medium">{result.suggested_new_prepayment.toFixed(2)} EUR/M</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack}>
            ← Zurück
          </Button>
          <Button variant="outline" onClick={onSaveDraft} disabled={isSaving}>
            {isSaving ? 'Speichert...' : 'Speichern & Beenden'}
          </Button>
        </div>
        <Button onClick={handleNext}>Weiter →</Button>
      </div>
    </div>
  );
}