import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Plus, Trash2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function VacancyPeriodManager({ units, onVacancyChange }) {
  const [vacancies, setVacancies] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState('');
  const [vacancyStart, setVacancyStart] = useState('');
  const [vacancyEnd, setVacancyEnd] = useState('');

  const handleAddVacancy = () => {
    if (!selectedUnit || !vacancyStart) {
      toast.error('Wähle eine Einheit und ein Startdatum');
      return;
    }

    if (vacancyEnd && new Date(vacancyStart) >= new Date(vacancyEnd)) {
      toast.error('Startdatum muss vor Enddatum liegen');
      return;
    }

    const unitVacancies = vacancies[selectedUnit] || [];
    const newVacancy = {
      id: Date.now().toString(),
      start: vacancyStart,
      end: vacancyEnd || null
    };

    const updated = { ...vacancies, [selectedUnit]: [...unitVacancies, newVacancy] };
    setVacancies(updated);
    onVacancyChange(updated);

    setSelectedUnit('');
    setVacancyStart('');
    setVacancyEnd('');
    toast.success('Leerstandszeitraum hinzugefügt');
  };

  const handleRemoveVacancy = (unitId, vacancyId) => {
    const updated = {
      ...vacancies,
      [unitId]: vacancies[unitId].filter(v => v.id !== vacancyId)
    };
    setVacancies(updated);
    onVacancyChange(updated);
    toast.success('Leerstandszeitraum entfernt');
  };

  const getDaysBetween = (start, end) => {
    if (!end) return '(andauernd)';
    const diff = new Date(end) - new Date(start);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    return `(${days} Tage)`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Leerstandszeiträume
        </CardTitle>
        <CardDescription>Verwalte Leerstände und deren Auswirkungen auf die Abrechnung</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-800">
            Leerstände werden automatisch berücksichtigt: Die Kosten für diese Zeiträume werden auf die restlichen Einheiten umgelegt.
          </p>
        </div>

        {showForm && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-4 border">
            <div className="space-y-2">
              <Label>Wohneinheit</Label>
              <Select value={selectedUnit} onValueChange={setSelectedUnit}>
                <SelectTrigger>
                  <SelectValue placeholder="Einheit wählen" />
                </SelectTrigger>
                <SelectContent>
                  {units.map(unit => (
                    <SelectItem key={unit.id} value={unit.id}>
                      {unit.name} {unit.area && `(${unit.area}m²)`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Leerstand ab</Label>
                <Input
                  type="date"
                  value={vacancyStart}
                  onChange={(e) => setVacancyStart(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Leerstand bis (optional)</Label>
                <Input
                  type="date"
                  value={vacancyEnd}
                  onChange={(e) => setVacancyEnd(e.target.value)}
                  min={vacancyStart}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleAddVacancy} className="gap-2">
                <Plus className="w-4 h-4" />
                Hinzufügen
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  setSelectedUnit('');
                  setVacancyStart('');
                  setVacancyEnd('');
                }}
              >
                Abbrechen
              </Button>
            </div>
          </div>
        )}

        {!showForm && (
          <Button onClick={() => setShowForm(true)} variant="outline" className="w-full gap-2">
            <Plus className="w-4 h-4" />
            Leerstandszeitraum hinzufügen
          </Button>
        )}

        {Object.entries(vacancies).length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold">Registrierte Leerstände:</h3>
            {Object.entries(vacancies).map(([unitId, unitVacancies]) => {
              const unit = units.find(u => u.id === unitId);
              return (
                <div key={unitId} className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">{unit?.name || unitId}</p>
                  {unitVacancies.map(vacancy => (
                    <div
                      key={vacancy.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded border text-sm"
                    >
                      <div>
                        <p className="font-medium">
                          {new Date(vacancy.start).toLocaleDateString('de-DE')}
                          {vacancy.end ? ` - ${new Date(vacancy.end).toLocaleDateString('de-DE')}` : ' (bis auf Weiteres)'}
                        </p>
                        <p className="text-gray-600">{getDaysBetween(vacancy.start, vacancy.end)}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveVacancy(unitId, vacancy.id)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}