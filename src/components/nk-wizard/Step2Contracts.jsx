import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { User, Home, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { parseISO, differenceInDays, format, max, min } from 'date-fns';
import { supabase } from '@/components/services/supabaseClient';
import PricingCheckout from './PricingCheckout';

export default function Step2Contracts({ data, onDataChange, onNext, onBack, onSaveDraft, isSaving }) {
  const [contracts, setContracts] = useState(data.contracts || []);
  const [vacancies, setVacancies] = useState(data.vacancies || []);
  const [personCounts, setPersonCounts] = useState({});

  const periodStart = parseISO(data.period_start);
  const periodEnd = parseISO(data.period_end);
  const totalDays = differenceInDays(periodEnd, periodStart) + 1;

  // Load lease contracts - Zentrale Supabase
  const { data: allContracts = [] } = useQuery({
    queryKey: ['lease-contracts'],
    queryFn: async () => {
      const { data, error } = await supabase.from('lease_contracts').select('*');
      if (error) {
        console.error('Error loading contracts:', error);
        return [];
      }
      return data || [];
    }
  });

  // Load tenants - Zentrale Supabase
  const { data: tenants = [] } = useQuery({
    queryKey: ['tenants'],
    queryFn: async () => {
      const { data, error } = await supabase.from('tenants').select('*');
      if (error) {
        console.error('Error loading tenants:', error);
        return [];
      }
      return data || [];
    }
  });

  // Load units - Zentrale Supabase
  const { data: units = [] } = useQuery({
    queryKey: ['units'],
    queryFn: async () => {
      const { data, error } = await supabase.from('units').select('*');
      if (error) {
        console.error('Error loading units:', error);
        return [];
      }
      return data || [];
    }
  });

  // Process contracts and detect vacancies
  useEffect(() => {
    if (allContracts.length === 0 || data.selected_units.length === 0) return;

    const processedContracts = [];
    const processedVacancies = [];

    data.selected_units.forEach(unitId => {
      const unitContracts = allContracts
        .filter(c => c.unit_id === unitId)
        .filter(c => {
          const contractStart = parseISO(c.start_date);
          const contractEnd = c.end_date ? parseISO(c.end_date) : periodEnd;
          return contractStart <= periodEnd && contractEnd >= periodStart;
        })
        .map(c => {
          const contractStart = parseISO(c.start_date);
          const contractEnd = c.end_date ? parseISO(c.end_date) : periodEnd;

          const effectiveStart = max([contractStart, periodStart]);
          const effectiveEnd = min([contractEnd, periodEnd]);
          const days = differenceInDays(effectiveEnd, effectiveStart) + 1;

          return {
            ...c,
            effective_start: format(effectiveStart, 'yyyy-MM-dd'),
            effective_end: format(effectiveEnd, 'yyyy-MM-dd'),
            days,
            day_factor: days / totalDays,
            tenant: tenants.find(t => t.id === c.tenant_id)
          };
        })
        .sort((a, b) => parseISO(a.effective_start) - parseISO(b.effective_start));

      processedContracts.push(...unitContracts);

      // Detect vacancies
      let lastEnd = periodStart;
      unitContracts.forEach(contract => {
        const contractStart = parseISO(contract.effective_start);
        if (contractStart > lastEnd) {
          const vacancyEnd = new Date(contractStart);
          vacancyEnd.setDate(vacancyEnd.getDate() - 1);
          const days = differenceInDays(vacancyEnd, lastEnd) + 1;

          processedVacancies.push({
            unit_id: unitId,
            vacancy_start: format(lastEnd, 'yyyy-MM-dd'),
            vacancy_end: format(vacancyEnd, 'yyyy-MM-dd'),
            days,
            day_factor: days / totalDays
          });
        }
        lastEnd = new Date(parseISO(contract.effective_end));
        lastEnd.setDate(lastEnd.getDate() + 1);
      });

      if (lastEnd <= periodEnd) {
        const days = differenceInDays(periodEnd, lastEnd) + 1;
        processedVacancies.push({
          unit_id: unitId,
          vacancy_start: format(lastEnd, 'yyyy-MM-dd'),
          vacancy_end: format(periodEnd, 'yyyy-MM-dd'),
          days,
          day_factor: days / totalDays
        });
      }
    });

    setContracts(processedContracts);
    setVacancies(processedVacancies);

    const counts = {};
    processedContracts.forEach(c => {
      counts[c.id] = c.number_of_persons || 1;
    });
    setPersonCounts(counts);
  }, [allContracts, tenants, data.selected_units, data.period_start, data.period_end]);

  const updatePersonCount = (contractId, count) => {
    setPersonCounts(prev => ({ ...prev, [contractId]: parseInt(count) || 1 }));
  };

  const getUnit = (unitId) => units.find(u => u.id === unitId);

  const getTotalPersons = () => {
    return Object.values(personCounts).reduce((sum, count) => sum + count, 0);
  };

  const handleNext = () => {
    const updatedContracts = contracts.map(c => ({
      ...c,
      number_of_persons: personCounts[c.id] || 1
    }));

    onDataChange({
      contracts: updatedContracts,
      vacancies,
      total_persons: getTotalPersons()
    });
    onNext();
  };

  const groupedByUnit = data.selected_units.map(unitId => {
    const unit = getUnit(unitId);
    const unitContracts = contracts.filter(c => c.unit_id === unitId);
    const unitVacancies = vacancies.filter(v => v.unit_id === unitId);
    const totalDaysCovered =
      unitContracts.reduce((sum, c) => sum + c.days, 0) +
      unitVacancies.reduce((sum, v) => sum + v.days, 0);
    const isComplete = totalDaysCovered === totalDays;

    return { unit, contracts: unitContracts, vacancies: unitVacancies, isComplete };
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <User className="w-6 h-6 text-purple-600" />
          Schritt 2: Mietverträge & Leerstände
        </h2>
        <p className="text-gray-600 mt-1">
          Zeitraum: {format(periodStart, 'dd.MM.yyyy')} - {format(periodEnd, 'dd.MM.yyyy')} ({totalDays} Tage)
        </p>
      </div>

      <PricingCheckout feature="bulk_contract_import">
        <Card className="border-blue-300 bg-blue-50">
          <CardContent className="p-4">
            <p className="text-sm text-blue-800">💡 <strong>Premium:</strong> CSV-Import für Mietverträge (Bulk-Upload verfügbar)</p>
          </CardContent>
        </Card>
      </PricingCheckout>

      {groupedByUnit.map(({ unit, contracts: unitContracts, vacancies: unitVacancies, isComplete }) => (
        <Card key={unit?.id} className={isComplete ? 'border-green-300' : 'border-amber-300'}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Home className="w-5 h-5 text-gray-400" />
                <span className="font-semibold">{unit?.name}</span>
                <span className="text-gray-500">({unit?.area} m²)</span>
              </div>
              <Badge variant={isComplete ? 'success' : 'warning'}>
                {isComplete ? (
                  <>
                    <CheckCircle className="w-3 h-3 mr-1" /> Vollständig
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3 h-3 mr-1" /> Unvollständig
                  </>
                )}
              </Badge>
            </div>

            <div className="space-y-3">
              {unitContracts.map(contract => (
                <div key={contract.id} className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">
                        {contract.tenant?.full_name || 'Unbekannter Mieter'}
                      </div>
                      <div className="text-sm text-gray-600">
                        {format(parseISO(contract.effective_start), 'dd.MM.yyyy')} -{' '}
                        {format(parseISO(contract.effective_end), 'dd.MM.yyyy')}
                        <span className="ml-2 text-purple-600">
                          ({contract.days} Tage, {(contract.day_factor * 100).toFixed(1)}%)
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div>
                        <label className="text-xs text-gray-500">Personen</label>
                        <Input
                          type="number"
                          min="1"
                          value={personCounts[contract.id] || 1}
                          onChange={e => updatePersonCount(contract.id, e.target.value)}
                          className="w-16"
                        />
                      </div>
                      <div className="text-right text-sm">
                        <div>NK-VZ: {(contract.utility_prepayment || 0).toFixed(2)} €/M</div>
                        <div>Heiz-VZ: {(contract.heating_prepayment || 0).toFixed(2)} €/M</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {unitVacancies.map((vacancy, idx) => (
                <div key={`vacancy-${idx}`} className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span className="font-medium text-amber-800">LEERSTAND</span>
                  </div>
                  <div className="text-sm text-amber-700 mt-1">
                    {format(parseISO(vacancy.vacancy_start), 'dd.MM.yyyy')} -{' '}
                    {format(parseISO(vacancy.vacancy_end), 'dd.MM.yyyy')}
                    <span className="ml-2">
                      ({vacancy.days} Tage, {(vacancy.day_factor * 100).toFixed(1)}%)
                    </span>
                  </div>
                  <div className="text-xs text-amber-600 mt-1">ℹ️ Kosten verbleiben beim Vermieter</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Summary */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-purple-600">{contracts.length}</div>
              <div className="text-sm text-gray-600">Mietverträge</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-amber-600">{vacancies.length}</div>
              <div className="text-sm text-gray-600">Leerstände</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{getTotalPersons()}</div>
              <div className="text-sm text-gray-600">Personen gesamt</div>
            </div>
          </div>
        </CardContent>
      </Card>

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