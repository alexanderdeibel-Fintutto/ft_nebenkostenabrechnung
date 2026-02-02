import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Building2, Home, CheckCircle, AlertCircle, Calendar, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { addMonths, format } from 'date-fns';
import { loadBuildingsSummary, loadUnitsWithLease } from '@/components/services/supabaseClient';
import PricingCheckout from './PricingCheckout';
import CreatePropertyModal from '@/components/properties/CreatePropertyModal';

export default function Step1BuildingPeriod({ data, onDataChange, onNext, onSaveDraft, isSaving }) {
  const [selectedProperty, setSelectedProperty] = useState(data.property_id || '');
  const [periodStart, setPeriodStart] = useState(data.period_start || '');
  const [periodEnd, setPeriodEnd] = useState(data.period_end || '');
  const [selectedUnits, setSelectedUnits] = useState(data.selected_units || []);
  const [showCreatePropertyModal, setShowCreatePropertyModal] = useState(false);
  const queryClient = useQueryClient();

  // Load properties - Zentrale Supabase View
  const { data: properties = [] } = useQuery({
    queryKey: ['buildings-summary'],
    queryFn: () => loadBuildingsSummary()
  });

  // Load units for selected property - Zentrale Supabase View
  const { data: units = [] } = useQuery({
    queryKey: ['units-with-lease', selectedProperty],
    queryFn: () => loadUnitsWithLease(selectedProperty),
    enabled: !!selectedProperty
  });

  // Auto-select all units when property changes
  useEffect(() => {
    if (selectedProperty && units.length > 0) {
      setSelectedUnits(units.map(u => u.id));
    }
  }, [selectedProperty, units]);

  // Auto-set period to last year
  useEffect(() => {
    if (!periodStart && !periodEnd) {
      const lastYear = new Date().getFullYear() - 1;
      setPeriodStart(`${lastYear}-01-01`);
      setPeriodEnd(`${lastYear}-12-31`);
    }
  }, []);

  const selectedUnitsData = units.filter(u => selectedUnits.includes(u.id));
  const totalSqm = selectedUnitsData.reduce((sum, u) => sum + (u.area || 0), 0);
  const allUnitsHaveSqm = selectedUnitsData.every(u => u.area && u.area > 0);

  // Calculate deadline
  const deadline = periodEnd ? format(addMonths(new Date(periodEnd), 12), 'dd.MM.yyyy') : '';

  const toggleUnit = (unitId) => {
    setSelectedUnits(prev =>
      prev.includes(unitId) ? prev.filter(id => id !== unitId) : [...prev, unitId]
    );
  };

  const handleNext = () => {
    if (!selectedProperty) {
      toast.error('Bitte wähle ein Objekt aus');
      return;
    }
    if (!periodStart || !periodEnd) {
      toast.error('Bitte definiere den Abrechnungszeitraum');
      return;
    }
    if (new Date(periodStart) >= new Date(periodEnd)) {
      toast.error('Das Startdatum muss vor dem Enddatum liegen');
      return;
    }
    if (selectedUnits.length === 0) {
      toast.error('Bitte wähle mindestens eine Wohneinheit aus');
      return;
    }
    if (!allUnitsHaveSqm) {
      toast.error('Alle ausgewählten Einheiten benötigen eine Wohnfläche (m²)');
      return;
    }

    onDataChange({
      property_id: selectedProperty,
      period_start: periodStart,
      period_end: periodEnd,
      selected_units: selectedUnits,
      total_sqm: totalSqm
    });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Building2 className="w-6 h-6 text-purple-600" />
          Schritt 1: Objekt & Abrechnungszeitraum
        </h2>
        <p className="text-gray-600 mt-1">Wähle das Objekt und den Zeitraum für die Nebenkostenabrechnung</p>
      </div>

      {/* Property Selection */}
      <Card>
        <CardContent className="p-6">
          <Label className="text-base font-semibold">Objekt auswählen *</Label>
          
          {properties.length === 0 ? (
            <div className="mt-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-900 mb-3">
                Du hast noch keine Objekte erstellt. Erstelle jetzt ein neues Objekt mit Adressverifizierung.
              </p>
              <Button
                onClick={() => setShowCreatePropertyModal(true)}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Neues Objekt erstellen
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Select value={selectedProperty} onValueChange={setSelectedProperty}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Objekt auswählen..." />
                </SelectTrigger>
                <SelectContent>
                  {properties.map(property => (
                    <SelectItem key={property.id} value={property.id}>
                      {property.name} - {property.street}, {property.zip_code} {property.city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                onClick={() => setShowCreatePropertyModal(true)}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Weiteres Objekt erstellen
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Property Modal */}
      <CreatePropertyModal
        isOpen={showCreatePropertyModal}
        onClose={() => setShowCreatePropertyModal(false)}
        onPropertyCreated={(newProperty) => {
          // Refresh properties list
          queryClient.invalidateQueries({ queryKey: ['buildings-summary'] });
          // Auto-select the newly created property
          setSelectedProperty(newProperty.id);
        }}
      />

      {/* Period Selection */}
      <Card>
        <CardContent className="p-6">
          <Label className="text-base font-semibold">Abrechnungszeitraum *</Label>
          <div className="grid grid-cols-2 gap-4 mt-2">
            <div>
              <Label className="text-sm text-gray-600">Von</Label>
              <Input type="date" value={periodStart} onChange={e => setPeriodStart(e.target.value)} />
            </div>
            <div>
              <Label className="text-sm text-gray-600">Bis</Label>
              <Input type="date" value={periodEnd} onChange={e => setPeriodEnd(e.target.value)} />
            </div>
          </div>
          {deadline && (
            <div className="mt-3 p-3 bg-amber-50 rounded-lg flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-600" />
              <span className="text-sm text-amber-800">
                Zustellfrist: {deadline} (12 Monate nach Ende des Abrechnungszeitraums)
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Unit Selection - Multi-Property Gate */}
      {selectedProperty && (
        <PricingCheckout feature="multi_property" threshold={units.length > 5}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <Label className="text-base font-semibold">Wohneinheiten auswählen</Label>
                <Button variant="outline" size="sm" onClick={() => setSelectedUnits(units.map(u => u.id))}>
                  Alle auswählen
                </Button>
              </div>

            <div className="space-y-2">
              {units.map(unit => (
                <div
                  key={unit.id}
                  className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                    selectedUnits.includes(unit.id) ? 'border-purple-300 bg-purple-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Checkbox checked={selectedUnits.includes(unit.id)} onCheckedChange={() => toggleUnit(unit.id)} />
                    <Home className="w-4 h-4 text-gray-400" />
                    <span className="font-medium">{unit.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    {unit.area ? (
                      <>
                        <span className="text-gray-600">{unit.area} m²</span>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </>
                    ) : (
                      <>
                        <span className="text-red-500">m² fehlt!</span>
                        <AlertCircle className="w-4 h-4 text-red-500" />
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span>Ausgewählt:</span>
                <span className="font-medium">
                  {selectedUnits.length} von {units.length} Einheiten
                </span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span>Gesamtfläche:</span>
                <span className="font-medium">{totalSqm.toFixed(2)} m²</span>
              </div>
            </div>

            {!allUnitsHaveSqm && selectedUnits.length > 0 && (
              <div className="mt-3 p-3 bg-red-50 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span className="text-sm text-red-800">
                  Einige Einheiten haben keine Wohnfläche hinterlegt. Bitte ergänzen oder von der Abrechnung ausschließen.
                </span>
              </div>
            )}
            </CardContent>
            </Card>
            </PricingCheckout>
            )}

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={onSaveDraft} disabled={isSaving}>
          {isSaving ? 'Speichert...' : 'Speichern & Beenden'}
        </Button>
        <Button
          onClick={handleNext}
          disabled={!selectedProperty || !periodStart || !periodEnd || selectedUnits.length === 0 || !allUnitsHaveSqm}
        >
          Weiter →
        </Button>
      </div>
    </div>
  );
}