import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Flame, Upload, FileUp } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/components/services/supabaseClient';

export default function Step5HeatingCosts({ data, onDataChange, onNext, onBack, onSaveDraft, isSaving }) {
  const [heatingData, setHeatingData] = useState(data.heating_data || {
    base_percentage: 30,
    consumption_percentage: 70,
    readings: {}
  });
  const [importedReadings, setImportedReadings] = useState(null);

  const contracts = data.contracts || [];
  const costItems = data.cost_items || [];

  // Filter heating costs
  const heatingCostItems = costItems.filter(item => item.is_heating_cost);

  // Load meter readings from Supabase (zentral)
  const { data: meterReadings = [] } = useQuery({
    queryKey: ['meter-readings'],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('meter_readings')
          .select('*');
        if (error) throw error;
        return data || [];
      } catch (error) {
        console.warn('Meter readings not available:', error);
        return [];
      }
    },
    enabled: true
  });

  if (heatingCostItems.length === 0) {
    // Skip if no heating costs
    useEffect(() => {
      onDataChange({ heating_data: heatingData });
      onNext();
    }, []);
    return null;
  }

  const updatePercentage = (type, value) => {
    const newVal = parseInt(value) || 0;
    if (type === 'base') {
      const consumption = 100 - newVal;
      setHeatingData(prev => ({
        ...prev,
        base_percentage: newVal,
        consumption_percentage: consumption
      }));
    }
  };

  const updateReading = (unitId, costName, value) => {
    setHeatingData(prev => ({
      ...prev,
      readings: {
        ...prev.readings,
        [unitId]: {
          ...(prev.readings[unitId] || {}),
          [costName]: parseFloat(value) || 0
        }
      }
    }));
  };

  const importFromZaehlerApp = () => {
    if (meterReadings.length === 0) {
      toast.error('Keine Zählerdaten aus FT_OCR_ZAEHLER gefunden');
      return;
    }

    // Group readings by unit and meter type
    const readings = {};
    meterReadings.forEach(reading => {
      if (!readings[reading.unit_id]) {
        readings[reading.unit_id] = {};
      }

      // Map meter types to heating cost types
      if (reading.meter_type === 'heat' || reading.meter_type === 'heating') {
        readings[reading.unit_id]['Heizung'] = reading.current_reading || 0;
      } else if (reading.meter_type === 'hot_water' || reading.meter_type === 'warmwasser') {
        readings[reading.unit_id]['Warmwasser'] = reading.current_reading || 0;
      }
    });

    setHeatingData(prev => ({
      ...prev,
      readings
    }));
    setImportedReadings(Object.keys(readings).length);
    toast.success(`${importedReadings} Einheiten importiert`);
  };

  const getUnitName = (unitId) => {
    const contract = contracts.find(c => c.unit_id === unitId);
    return contract ? `${contract.tenant?.first_name} ${contract.tenant?.last_name}` : unitId;
  };

  const uniqueUnits = [...new Set(contracts.map(c => c.unit_id))];

  const handleNext = () => {
    // Validate that all units have readings
    const missingReadings = uniqueUnits.filter(
      unitId => !heatingData.readings[unitId] || Object.values(heatingData.readings[unitId] || {}).every(v => !v)
    );

    if (missingReadings.length > 0) {
      toast.error(`Zählerstände fehlen für: ${missingReadings.map(u => getUnitName(u)).join(', ')}`);
      return;
    }

    onDataChange({ heating_data: heatingData });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Flame className="w-6 h-6 text-orange-600" />
          Schritt 5: Heizkosten & Verbrauchsdaten
        </h2>
        <p className="text-gray-600 mt-1">
          Erfasse Zählerstände und konfiguriere die Aufteilung nach HeizkostenV
        </p>
      </div>

      {/* HeizkostenV Configuration */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">HeizkostenV-Aufteilung</h3>
          <div className="space-y-4">
            <div>
              <Label className="text-sm">Grundkosten-Anteil: {heatingData.base_percentage}%</Label>
              <Input
                type="range"
                min="0"
                max="100"
                value={heatingData.base_percentage}
                onChange={(e) => updatePercentage('base', e.target.value)}
                className="w-full"
              />
              <div className="text-xs text-gray-500 mt-1">
                Nach Wohnfläche umgelegt
              </div>
            </div>
            <div>
              <Label className="text-sm">Verbrauchskosten-Anteil: {heatingData.consumption_percentage}%</Label>
              <Input
                type="range"
                min="0"
                max="100"
                value={heatingData.consumption_percentage}
                disabled
                className="w-full opacity-50"
              />
              <div className="text-xs text-gray-500 mt-1">
                Nach Verbrauch (Zählerstand) umgelegt
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Import from FT_OCR_ZAEHLER - Premium Feature */}
       <PricingCheckout feature="meter_auto_import">
         {meterReadings.length > 0 && (
           <Card className="border-blue-300 bg-blue-50">
             <CardContent className="p-6">
               <h3 className="font-semibold mb-3 flex items-center gap-2">
                 <Upload className="w-4 h-4" />
                 Import aus FT_OCR_ZAEHLER
               </h3>
               <p className="text-sm text-blue-800 mb-4">
                 {meterReadings.length} Zählerdaten gefunden. Klicke um zu importieren.
               </p>
               <Button onClick={importFromZaehlerApp} variant="outline" className="w-full">
                 <FileUp className="w-4 h-4 mr-2" />
                 Zählerstände importieren
               </Button>
               {importedReadings && (
                 <div className="text-xs text-blue-700 mt-2">
                   ✓ {importedReadings} Einheiten importiert
                 </div>
               )}
             </CardContent>
           </Card>
         )}
       </PricingCheckout>

      {/* Manual Meter Readings */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">Zählerstände (manuell)</h3>
          <div className="space-y-6">
            {uniqueUnits.map(unitId => (
              <div key={unitId} className="border-b pb-4 last:border-b-0">
                <div className="font-medium mb-3">{getUnitName(unitId)}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {heatingCostItems.map(cost => (
                    <div key={`${unitId}-${cost.name}`}>
                      <Label className="text-sm">{cost.name} (kWh)</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={heatingData.readings?.[unitId]?.[cost.name] || ''}
                        onChange={(e) => updateReading(unitId, cost.name, e.target.value)}
                        placeholder="z.B. 12345.67"
                        className="mt-1"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Info */}
      <Alert>
        <Flame className="h-4 w-4" />
        <AlertDescription>
          Die Heizkosten werden aufgeteilt nach HeizkostenV: {heatingData.base_percentage}% Grundkosten (nach Fläche) + {heatingData.consumption_percentage}% Verbrauchskosten (nach Zählerstand)
        </AlertDescription>
      </Alert>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack}>← Zurück</Button>
          <Button variant="outline" onClick={onSaveDraft} disabled={isSaving}>
            {isSaving ? 'Speichert...' : 'Speichern'}
          </Button>
        </div>
        <Button onClick={handleNext}>Weiter →</Button>
      </div>
    </div>
  );
}