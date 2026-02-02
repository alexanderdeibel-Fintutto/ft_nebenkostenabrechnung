import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Plus, X, DollarSign, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import AIAllocationSuggestions from './AIAllocationSuggestions';
import { loadCostTypes } from '@/components/services/supabaseClient';
import PricingCheckout from './PricingCheckout';

export default function Step3Costs({ data, onDataChange, onNext, onBack, onSaveDraft, isSaving }) {
  const [selectedCosts, setSelectedCosts] = useState(data.costs || {});
  const [customCosts, setCustomCosts] = useState(data.custom_costs || []);
  const [newCost, setNewCost] = useState({ name: '', amount: '', key: 'sqm' });
  const [confirmedNonAllocatable, setConfirmedNonAllocatable] = useState(data.confirmed_non_allocatable || false);

  const { data: costTypes = [] } = useQuery({
    queryKey: ['costTypes'],
    queryFn: () => loadCostTypes()
  });

  // Group costs by category
  const allocatableCosts = costTypes.filter(ct => ct.is_allocatable && ct.category !== 'nicht_umlagefaehig');
  const nonAllocatableCosts = costTypes.filter(ct => !ct.is_allocatable || ct.category === 'nicht_umlagefaehig');

  const groupedByCategory = {};
  allocatableCosts.forEach(cost => {
    if (!groupedByCategory[cost.category]) {
      groupedByCategory[cost.category] = [];
    }
    groupedByCategory[cost.category].push(cost);
  });

  const toggleCost = (costId) => {
    setSelectedCosts(prev => {
      if (prev[costId]) {
        const newSelection = { ...prev };
        delete newSelection[costId];
        return newSelection;
      } else {
        return { ...prev, [costId]: { amount: 0, key: 'sqm' } };
      }
    });
  };

  const updateCostAmount = (costId, amount) => {
    setSelectedCosts(prev => ({
      ...prev,
      [costId]: { ...prev[costId], amount: parseFloat(amount) || 0 }
    }));
  };

  const updateCostKey = (costId, key) => {
    setSelectedCosts(prev => ({
      ...prev,
      [costId]: { ...prev[costId], key }
    }));
  };

  const addCustomCost = () => {
    if (!newCost.name || !newCost.amount) {
      toast.error('Bitte Name und Betrag eingeben');
      return;
    }
    setCustomCosts(prev => [...prev, { ...newCost, id: Date.now() }]);
    setNewCost({ name: '', amount: '', key: 'sqm' });
    toast.success('Benutzerdefinierte Kosten hinzugefügt');
  };

  const removeCost = (costId) => {
    setCustomCosts(prev => prev.filter(c => c.id !== costId));
  };

  const totalAmount = Object.values(selectedCosts).reduce((sum, cost) => sum + (cost.amount || 0), 0) +
                      customCosts.reduce((sum, cost) => sum + (cost.amount || 0), 0);

  const handleNext = () => {
    if (Object.keys(selectedCosts).length === 0 && customCosts.length === 0) {
      toast.error('Bitte wähle mindestens eine Kostenposition aus');
      return;
    }

    if (nonAllocatableCosts.length > 0 && !confirmedNonAllocatable) {
      toast.error('Bitte bestätige, dass du die nicht umlagefähigen Kosten berücksichtigt hast');
      return;
    }

    // Transform selected costs to OperatingCostItem format
    const costItems = Object.entries(selectedCosts).map(([costId, costData]) => {
      const costType = costTypes.find(ct => ct.id === costId);
      return {
        cost_type_id: costId,
        name: costType?.name,
        betrkv_number: costType?.betrkv_number,
        total_amount: costData.amount,
        allocation_key: costData.key,
        is_allocatable: true,
        is_heating_cost: costType?.is_heating_cost || false,
        base_cost_percentage: costType?.base_cost_percentage,
        consumption_cost_percentage: costType?.consumption_cost_percentage
      };
    });

    // Add custom costs
    const customCostItems = customCosts.map(cost => ({
      name: cost.name,
      total_amount: cost.amount,
      allocation_key: cost.key,
      is_allocatable: true,
      is_heating_cost: false
    }));

    onDataChange({
      cost_items: [...costItems, ...customCostItems],
      total_costs: totalAmount,
      confirmed_non_allocatable: confirmedNonAllocatable
    });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <DollarSign className="w-6 h-6 text-purple-600" />
          Schritt 3: Betriebskosten
        </h2>
        <p className="text-gray-600 mt-1">
          Wähle die Kostenarten und gib die Gesamtbeträge ein
        </p>
      </div>

      {/* Allocatable Costs */}
      <div className="space-y-4">
        {Object.entries(groupedByCategory).map(([category, costs]) => (
          <Card key={category}>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 capitalize">{category.replace(/_/g, ' ')}</h3>
              <div className="space-y-3">
                {costs.map(cost => (
                  <div
                    key={cost.id}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      selectedCosts[cost.id]
                        ? 'border-purple-300 bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={!!selectedCosts[cost.id]}
                        onCheckedChange={() => toggleCost(cost.id)}
                      />
                      <div className="flex-1">
                        <div className="font-medium">{cost.name}</div>
                        {cost.betrkv_number && (
                          <div className="text-xs text-gray-500">{cost.betrkv_number}</div>
                        )}
                      </div>

                      {selectedCosts[cost.id] && (
                        <div className="flex items-center gap-2">
                          <div>
                            <Label className="text-xs">Betrag (€)</Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={selectedCosts[cost.id].amount}
                              onChange={(e) => updateCostAmount(cost.id, e.target.value)}
                              className="w-24"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Umlage</Label>
                            <Select
                              value={selectedCosts[cost.id].key}
                              onValueChange={(key) => updateCostKey(cost.id, key)}
                            >
                              <SelectTrigger className="w-28">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="sqm">m² Fläche</SelectItem>
                                <SelectItem value="persons">Personen</SelectItem>
                                <SelectItem value="units">Einheiten</SelectItem>
                                {cost.is_heating_cost && (
                                  <SelectItem value="consumption">Verbrauch</SelectItem>
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* AI Allocation Suggestions */}
      <PricingCheckout feature="ai_cost_allocation">
        <AIAllocationSuggestions
        propertyId={data.property_id}
        costItems={Object.entries(selectedCosts).map(([costId, costData]) => {
          const costType = costTypes.find(ct => ct.id === costId);
          return {
            id: costId,
            name: costType?.name,
            allocation_key: costData.key,
            total_amount: costData.amount
          };
        })}
        onApplySuggestions={(updatedItems) => {
          const newSelectedCosts = { ...selectedCosts };
          updatedItems.forEach(item => {
            if (newSelectedCosts[item.id]) {
              newSelectedCosts[item.id].key = item.allocation_key;
            }
          });
          setSelectedCosts(newSelectedCosts);
        }}
        />
        </PricingCheckout>

        {/* Custom Costs */}
        <PricingCheckout feature="custom_cost_types">
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">Benutzerdefinierte Kosten</h3>
          <div className="space-y-3 mb-4">
            {customCosts.map(cost => (
              <div key={cost.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium">{cost.name}</div>
                  <div className="text-sm text-gray-600">{cost.amount.toFixed(2)} € ({cost.key})</div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeCost(cost.id)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm">Name</Label>
                <Input
                  value={newCost.name}
                  onChange={(e) => setNewCost(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="z.B. Kehrwoche"
                />
              </div>
              <div>
                <Label className="text-sm">Betrag (€)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newCost.amount}
                  onChange={(e) => setNewCost(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="0.00"
                />
              </div>
            </div>
            <div>
              <Label className="text-sm">Umlageschlüssel</Label>
              <Select value={newCost.key} onValueChange={(key) => setNewCost(prev => ({ ...prev, key }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sqm">m² Fläche</SelectItem>
                  <SelectItem value="persons">Personen</SelectItem>
                  <SelectItem value="units">Einheiten</SelectItem>
                  <SelectItem value="direct">Direkt (manuell)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={addCustomCost} variant="outline" className="w-full">
              <Plus className="w-4 h-4 mr-2" /> Kosten hinzufügen
            </Button>
          </div>
          </CardContent>
          </Card>
          </PricingCheckout>

          {/* Non-Allocatable Warning */}
      {nonAllocatableCosts.length > 0 && (
        <Card className="border-amber-300 bg-amber-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-semibold text-amber-900 mb-2">Nicht umlagefähige Kosten</h4>
                <p className="text-sm text-amber-800 mb-3">
                  Diese Kostenarten können rechtlich nicht auf Mieter umgelegt werden:
                </p>
                <ul className="text-sm text-amber-800 mb-4 list-disc list-inside">
                  {nonAllocatableCosts.map(cost => (
                    <li key={cost.id}>{cost.name}</li>
                  ))}
                </ul>
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={confirmedNonAllocatable}
                    onCheckedChange={(checked) => setConfirmedNonAllocatable(checked)}
                  />
                  <Label className="text-sm text-amber-900">
                    Ich habe die nicht umlagefähigen Kosten berücksichtigt und davon Abstand genommen
                  </Label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      <Card>
        <CardContent className="p-4">
          <div className="flex justify-between items-center">
            <span className="font-semibold">Gesamtbetrag:</span>
            <span className="text-2xl font-bold text-purple-600">
              {totalAmount.toFixed(2)} €
            </span>
          </div>
        </CardContent>
      </Card>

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