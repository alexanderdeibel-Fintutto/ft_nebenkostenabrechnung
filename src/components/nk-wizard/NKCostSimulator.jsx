import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Save, Copy } from 'lucide-react';
import { toast } from 'sonner';

export default function NKCostSimulator({ units, costs, onApplyScenario }) {
  const [scenarios, setScenarios] = useState([]);
  const [currentScenario, setCurrentScenario] = useState({
    name: 'Szenario 1',
    sqmPercentage: 50,
    personsPercentage: 30,
    fixedPercentage: 20
  });

  const totalCosts = useMemo(() => {
    return (costs || []).reduce((sum, c) => sum + c.amount, 0);
  }, [costs]);

  const simulatedDistribution = useMemo(() => {
    return (units || []).map(unit => {
      let unitCost = 0;

      // Distribute based on allocation keys
      costs?.forEach(cost => {
        let share = 0;
        switch (cost.allocation_key) {
          case 'sqm':
            share = (unit.area / (units.reduce((s, u) => s + u.area, 0))) * cost.amount;
            break;
          case 'persons':
            share = (unit.persons / (units.reduce((s, u) => s + u.persons, 0))) * cost.amount;
            break;
          case 'units':
            share = cost.amount / units.length;
            break;
          default:
            share = cost.amount / units.length;
        }
        unitCost += share;
      });

      return {
        id: unit.id,
        name: unit.name,
        cost: unitCost,
        percentage: ((unitCost / totalCosts) * 100).toFixed(1)
      };
    });
  }, [units, costs, totalCosts]);

  const handleSaveScenario = () => {
    if (!currentScenario.name) {
      toast.error('Name erforderlich');
      return;
    }

    const exists = scenarios.find(s => s.name === currentScenario.name);
    if (exists) {
      setScenarios(scenarios.map(s => s.name === currentScenario.name ? currentScenario : s));
      toast.success('Szenario aktualisiert');
    } else {
      setScenarios([...scenarios, currentScenario]);
      toast.success('Szenario gespeichert');
    }
  };

  const handleApply = () => {
    onApplyScenario?.(currentScenario);
    toast.success('Szenario angewendet');
  };

  return (
    <div className="space-y-4">
      {/* Simulator */}
      <Card>
        <CardHeader>
          <CardTitle>Verteilschlüssel-Simulator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Nach Quadratmetern: {currentScenario.sqmPercentage}%
            </label>
            <Slider
              value={[currentScenario.sqmPercentage]}
              onValueChange={(v) =>
                setCurrentScenario({
                  ...currentScenario,
                  sqmPercentage: v[0],
                  personsPercentage: Math.max(0, 100 - v[0] - currentScenario.fixedPercentage)
                })
              }
              max={100}
              step={5}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nach Personenanzahl: {currentScenario.personsPercentage}%
            </label>
            <Slider
              value={[currentScenario.personsPercentage]}
              onValueChange={(v) =>
                setCurrentScenario({
                  ...currentScenario,
                  personsPercentage: v[0],
                  sqmPercentage: Math.max(0, 100 - v[0] - currentScenario.fixedPercentage)
                })
              }
              max={100}
              step={5}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Pauschal pro Einheit: {currentScenario.fixedPercentage}%
            </label>
            <Slider
              value={[currentScenario.fixedPercentage]}
              onValueChange={(v) =>
                setCurrentScenario({
                  ...currentScenario,
                  fixedPercentage: v[0],
                  personsPercentage: Math.max(0, 100 - v[0] - currentScenario.sqmPercentage)
                })
              }
              max={100}
              step={5}
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSaveScenario} variant="outline" className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              Speichern
            </Button>
            <Button onClick={handleApply} className="flex-1 bg-purple-600 hover:bg-purple-700">
              Anwenden
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Live Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Live-Vorschau</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {simulatedDistribution.map(dist => (
              <div key={dist.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <div className="font-medium text-sm">{dist.name}</div>
                  <div className="text-xs text-gray-500">{dist.percentage}% der Kosten</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-purple-600">{dist.cost.toFixed(2)} €</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Saved Scenarios */}
      {scenarios.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Gespeicherte Szenarien</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {scenarios.map(scenario => (
              <div key={scenario.name} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <div className="font-medium text-sm">{scenario.name}</div>
                  <div className="text-xs text-gray-500">
                    {scenario.sqmPercentage}% sqm • {scenario.personsPercentage}% pers • {scenario.fixedPercentage}% pausch
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setCurrentScenario(scenario);
                    handleApply();
                  }}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}