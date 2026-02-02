import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function NKBatchCorrection({ statementId, onApply }) {
  const [corrections, setCorrections] = useState([]);
  const [newCorrection, setNewCorrection] = useState({
    field: '',
    operation: 'set',
    value: ''
  });
  const [applying, setApplying] = useState(false);

  const fields = [
    { value: 'total_prepayments', label: 'Vorauszahlungen' },
    { value: 'heating_reading', label: 'Heizstände' },
    { value: 'direct_costs', label: 'Direktkosten' },
    { value: 'vacancy_days', label: 'Leerstandstage' }
  ];

  const operations = [
    { value: 'set', label: 'Setzen auf' },
    { value: 'add', label: 'Addieren' },
    { value: 'multiply', label: 'Multiplizieren mit' },
    { value: 'percentage', label: 'Um % erhöhen' }
  ];

  const handleAddCorrection = () => {
    if (!newCorrection.field || !newCorrection.value) {
      toast.error('Felder ausfüllen');
      return;
    }
    setCorrections([...corrections, { ...newCorrection, id: Math.random() }]);
    setNewCorrection({ field: '', operation: 'set', value: '' });
  };

  const handleApply = async () => {
    setApplying(true);
    try {
      const result = await base44.functions.invoke('applyNKBatchCorrections', {
        statement_id: statementId,
        corrections
      });
      
      toast.success(`${result.data.units_affected} Einheiten korrigiert`);
      onApply(result.data);
      setCorrections([]);
    } catch (err) {
      toast.error('Fehler beim Anwenden: ' + err.message);
    } finally {
      setApplying(false);
    }
  };

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="text-base">Batch-Korrektionen</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <Select value={newCorrection.field} onValueChange={(v) => setNewCorrection({ ...newCorrection, field: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Feld wählen" />
            </SelectTrigger>
            <SelectContent>
              {fields.map(f => (
                <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={newCorrection.operation} onValueChange={(v) => setNewCorrection({ ...newCorrection, operation: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {operations.map(o => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            type="number"
            step="0.01"
            placeholder="Wert"
            value={newCorrection.value}
            onChange={(e) => setNewCorrection({ ...newCorrection, value: e.target.value })}
          />

          <Button onClick={handleAddCorrection} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Hinzufügen
          </Button>
        </div>

        {corrections.length > 0 && (
          <div className="space-y-2 p-3 bg-white rounded">
            {corrections.map(corr => (
              <div key={corr.id} className="flex justify-between items-center text-sm">
                <span>
                  {fields.find(f => f.value === corr.field)?.label} {corr.operation} {corr.value}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setCorrections(corrections.filter(c => c.id !== corr.id))}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}
            <Button onClick={handleApply} disabled={applying} className="w-full bg-blue-600 hover:bg-blue-700">
              Anwenden ({corrections.length})
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}