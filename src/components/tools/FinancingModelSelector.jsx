import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, TrendingDown, Calendar, Info, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FinancingModelSelector({ formData, onUpdate }) {
  const [scenarios, setScenarios] = useState([
    {
      id: 1,
      name: 'Standard Annuität',
      type: 'annuitaet',
      zinssatz: formData.zinssatz || 3.5,
      tilgungssatz: formData.tilgungssatz || 2,
      zinsbindung: 10,
      sollzinsnachZinsbindung: 4.0,
    }
  ]);

  const addScenario = () => {
    const newScenario = {
      id: Date.now(),
      name: `Szenario ${scenarios.length + 1}`,
      type: 'annuitaet',
      zinssatz: formData.zinssatz || 3.5,
      tilgungssatz: formData.tilgungssatz || 2,
      zinsbindung: 10,
      sollzinsnachZinsbindung: 4.0,
    };
    setScenarios([...scenarios, newScenario]);
  };

  const removeScenario = (id) => {
    if (scenarios.length > 1) {
      setScenarios(scenarios.filter(s => s.id !== id));
    }
  };

  const updateScenario = (id, field, value) => {
    setScenarios(scenarios.map(s => 
      s.id === id ? { ...s, [field]: value } : s
    ));
  };

  const applyScenario = (scenario) => {
    onUpdate({
      ...formData,
      finanzierungsmodell: scenario.type,
      zinssatz: scenario.zinssatz,
      tilgungssatz: scenario.tilgungssatz,
      zinsbindung: scenario.zinsbindung,
      sollzinsnachZinsbindung: scenario.sollzinsnachZinsbindung,
      tilgungsaussetzung_jahre: scenario.tilgungsaussetzung_jahre || 0,
    });
  };

  const getModelDescription = (type) => {
    const descriptions = {
      annuitaet: 'Konstante monatliche Rate aus Zins und Tilgung',
      tilgungsaussetzung: 'Nur Zinsen zahlen, keine Tilgung (endfällig)',
      variable_tilgung: 'Flexible Tilgung mit Sondertilgungsoptionen',
      kombi: 'Kombination aus verschiedenen Finanzierungsformen'
    };
    return descriptions[type] || '';
  };

  const calculateMonthlyRate = (scenario) => {
    const darlehen = formData.darlehensbetrag || (formData.kaufpreis - formData.eigenkapital);
    if (scenario.type === 'tilgungsaussetzung') {
      return (darlehen * (scenario.zinssatz / 100)) / 12;
    }
    const monatszins = scenario.zinssatz / 100 / 12;
    const annuitaetsfaktor = scenario.tilgungssatz / 100 / 12;
    return darlehen * (monatszins + annuitaetsfaktor);
  };

  return (
    <div className="space-y-6">
      <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-indigo-600" />
            Erweiterte Finanzierungsmodelle
          </CardTitle>
          <CardDescription>
            Vergleiche verschiedene Finanzierungsszenarien und finde die optimale Lösung
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-600">
              {scenarios.length} Szenario{scenarios.length !== 1 ? 'en' : ''} erstellt
            </p>
            <Button onClick={addScenario} size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Szenario hinzufügen
            </Button>
          </div>

          <Tabs defaultValue={scenarios[0]?.id.toString()} className="w-full">
            <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${Math.min(scenarios.length, 4)}, 1fr)` }}>
              {scenarios.map((scenario, idx) => (
                <TabsTrigger key={scenario.id} value={scenario.id.toString()}>
                  {scenario.name}
                </TabsTrigger>
              ))}
            </TabsList>

            <AnimatePresence mode="wait">
              {scenarios.map((scenario) => (
                <TabsContent key={scenario.id} value={scenario.id.toString()}>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4 pt-4"
                  >
                    {/* Scenario Name & Type */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Szenario-Name</Label>
                        <Input
                          value={scenario.name}
                          onChange={(e) => updateScenario(scenario.id, 'name', e.target.value)}
                          placeholder="z.B. Optimale Finanzierung"
                        />
                      </div>
                      <div>
                        <Label>Finanzierungsmodell</Label>
                        <select
                          value={scenario.type}
                          onChange={(e) => updateScenario(scenario.id, 'type', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="annuitaet">Annuitätendarlehen</option>
                          <option value="tilgungsaussetzung">Tilgungsaussetzung (endfällig)</option>
                          <option value="variable_tilgung">Variable Tilgung</option>
                          <option value="kombi">Kombination</option>
                        </select>
                        <p className="text-xs text-gray-500 mt-1">
                          {getModelDescription(scenario.type)}
                        </p>
                      </div>
                    </div>

                    {/* Interest & Repayment */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Sollzins p.a. (%)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={scenario.zinssatz}
                          onChange={(e) => updateScenario(scenario.id, 'zinssatz', parseFloat(e.target.value))}
                        />
                      </div>
                      {scenario.type !== 'tilgungsaussetzung' && (
                        <div>
                          <Label>Anfängliche Tilgung (%)</Label>
                          <Input
                            type="number"
                            step="0.1"
                            value={scenario.tilgungssatz}
                            onChange={(e) => updateScenario(scenario.id, 'tilgungssatz', parseFloat(e.target.value))}
                          />
                        </div>
                      )}
                    </div>

                    {/* Fixed Interest Period */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          Zinsbindung (Jahre)
                        </Label>
                        <select
                          value={scenario.zinsbindung}
                          onChange={(e) => updateScenario(scenario.id, 'zinsbindung', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value={5}>5 Jahre</option>
                          <option value={10}>10 Jahre</option>
                          <option value={15}>15 Jahre</option>
                          <option value={20}>20 Jahre</option>
                          <option value={25}>25 Jahre</option>
                          <option value={30}>30 Jahre</option>
                        </select>
                      </div>
                      <div>
                        <Label>Sollzins nach Zinsbindung (%)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={scenario.sollzinsnachZinsbindung}
                          onChange={(e) => updateScenario(scenario.id, 'sollzinsnachZinsbindung', parseFloat(e.target.value))}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Geschätzter Anschlusszins
                        </p>
                      </div>
                    </div>

                    {/* Tilgungsaussetzung specific */}
                    {scenario.type === 'tilgungsaussetzung' && (
                      <div>
                        <Label>Tilgungsaussetzung (Jahre)</Label>
                        <Input
                          type="number"
                          value={scenario.tilgungsaussetzung_jahre || 0}
                          onChange={(e) => updateScenario(scenario.id, 'tilgungsaussetzung_jahre', parseInt(e.target.value))}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Anzahl Jahre ohne Tilgung (nur Zinszahlung)
                        </p>
                      </div>
                    )}

                    {/* Preview */}
                    <div className="p-4 bg-white rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Monatliche Rate:</span>
                        <span className="text-lg font-bold text-indigo-600">
                          {calculateMonthlyRate(scenario).toLocaleString('de-DE', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          })} €
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Info className="w-3 h-3" />
                        <span>
                          {scenario.type === 'tilgungsaussetzung' 
                            ? 'Nur Zinsen (endfällige Tilgung)'
                            : `Zins + Tilgung über ${scenario.zinsbindung} Jahre Zinsbindung`
                          }
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => applyScenario(scenario)}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                      >
                        <Calculator className="w-4 h-4 mr-2" />
                        Szenario anwenden
                      </Button>
                      {scenarios.length > 1 && (
                        <Button
                          onClick={() => removeScenario(scenario.id)}
                          variant="outline"
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </motion.div>
                </TabsContent>
              ))}
            </AnimatePresence>
          </Tabs>
        </CardContent>
      </Card>

      {/* Scenario Comparison */}
      {scenarios.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-green-600" />
              Szenarien-Vergleich
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-2">Szenario</th>
                    <th className="text-right py-2 px-2">Modell</th>
                    <th className="text-right py-2 px-2">Zinssatz</th>
                    <th className="text-right py-2 px-2">Tilgung</th>
                    <th className="text-right py-2 px-2">Zinsbindung</th>
                    <th className="text-right py-2 px-2">Rate/Monat</th>
                  </tr>
                </thead>
                <tbody>
                  {scenarios.map((scenario) => (
                    <tr key={scenario.id} className="border-b hover:bg-gray-50">
                      <td className="py-2 px-2 font-medium">{scenario.name}</td>
                      <td className="py-2 px-2 text-right">
                        <Badge variant="outline" className="text-xs">
                          {scenario.type === 'annuitaet' && 'Annuität'}
                          {scenario.type === 'tilgungsaussetzung' && 'Endfällig'}
                          {scenario.type === 'variable_tilgung' && 'Variabel'}
                          {scenario.type === 'kombi' && 'Kombi'}
                        </Badge>
                      </td>
                      <td className="py-2 px-2 text-right">{scenario.zinssatz}%</td>
                      <td className="py-2 px-2 text-right">
                        {scenario.type === 'tilgungsaussetzung' ? '-' : `${scenario.tilgungssatz}%`}
                      </td>
                      <td className="py-2 px-2 text-right">{scenario.zinsbindung} Jahre</td>
                      <td className="py-2 px-2 text-right font-semibold">
                        {calculateMonthlyRate(scenario).toLocaleString('de-DE', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })} €
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}