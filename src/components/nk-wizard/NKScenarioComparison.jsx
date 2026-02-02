import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function NKScenarioComparison({ statementId }) {
  const [scenarios, setScenarios] = useState([]);
  const [newScenario, setNewScenario] = useState({ name: '', heating_base: 30 });
  const [loading, setLoading] = useState(false);

  const handleAddScenario = async () => {
    if (!newScenario.name) {
      toast.error('Szenario-Namen eingeben');
      return;
    }

    setLoading(true);
    try {
      const result = await base44.functions.invoke('createNKScenario', {
        statement_id: statementId,
        scenario_name: newScenario.name,
        heating_base_percentage: newScenario.heating_base
      });

      setScenarios([...scenarios, result.data]);
      setNewScenario({ name: '', heating_base: 30 });
      toast.success('Szenario erstellt');
    } catch (err) {
      toast.error('Fehler beim Erstellen');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveScenario = async (scenarioId) => {
    try {
      await base44.functions.invoke('deleteNKScenario', { scenario_id: scenarioId });
      setScenarios(scenarios.filter(s => s.id !== scenarioId));
      toast.success('Szenario gelöscht');
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Szenarien vergleichen</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Szenario-Name (z.B. Optimiert)"
            value={newScenario.name}
            onChange={(e) => setNewScenario({ ...newScenario, name: e.target.value })}
          />
          <Input
            type="number"
            min="0"
            max="100"
            placeholder="Heizung Basis %"
            value={newScenario.heating_base}
            onChange={(e) => setNewScenario({ ...newScenario, heating_base: parseInt(e.target.value) })}
            className="w-32"
          />
          <Button onClick={handleAddScenario} disabled={loading}>
            <Plus className="w-4 h-4 mr-2" />
            Hinzufügen
          </Button>
        </div>

        {scenarios.length > 0 && (
          <div className="space-y-2">
            {scenarios.map(scenario => (
              <div key={scenario.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <div>
                  <div className="font-medium">{scenario.name}</div>
                  <div className="text-sm text-gray-600">
                    Heizung: {scenario.heating_base_percentage}% / {100 - scenario.heating_base_percentage}%
                  </div>
                  <div className="text-sm font-semibold text-purple-600 mt-1">
                    Summe: {scenario.total_costs?.toFixed(2)} €
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleRemoveScenario(scenario.id)}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}