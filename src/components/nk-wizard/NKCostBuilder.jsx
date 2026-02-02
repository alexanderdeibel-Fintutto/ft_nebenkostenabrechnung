import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, GripVertical, Edit2, Check, X } from 'lucide-react';
import { Reorder } from 'framer-motion';
import { toast } from 'sonner';

const COMMON_COSTS = [
  { name: 'Heizkosten', category: 'heating', allocation_key: 'heating' },
  { name: 'Warmwasser', category: 'water', allocation_key: 'water' },
  { name: 'Kaltwasser', category: 'water', allocation_key: 'water' },
  { name: 'Abwasser', category: 'waste', allocation_key: 'sqm' },
  { name: 'Müllabfuhr', category: 'waste', allocation_key: 'sqm' },
  { name: 'Hausmeister', category: 'maintenance', allocation_key: 'sqm' },
  { name: 'Gebäudeversicherung', category: 'insurance', allocation_key: 'sqm' },
  { name: 'Straßenreinigung', category: 'maintenance', allocation_key: 'sqm' }
];

export default function NKCostBuilder({ costs, onCostsChange }) {
  const [items, setItems] = useState(costs || []);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [newItem, setNewItem] = useState({ name: '', amount: '', category: '', allocation_key: 'sqm' });

  const handleAddQuick = (template) => {
    const id = Math.random();
    const updated = [...items, { ...template, id, amount: 0, isNew: true }];
    setItems(updated);
    onCostsChange(updated);
    toast.success(`${template.name} hinzugefügt`);
  };

  const handleAddCustom = () => {
    if (!newItem.name || !newItem.amount) {
      toast.error('Name und Betrag erforderlich');
      return;
    }
    const updated = [...items, { ...newItem, id: Math.random(), amount: parseFloat(newItem.amount) }];
    setItems(updated);
    onCostsChange(updated);
    setNewItem({ name: '', amount: '', category: '', allocation_key: 'sqm' });
    toast.success('Kostenzeile hinzugefügt');
  };

  const handleEdit = (id) => {
    const item = items.find(i => i.id === id);
    setEditingId(id);
    setEditValue(item.amount.toString());
  };

  const handleSaveEdit = (id) => {
    const updated = items.map(i => 
      i.id === id ? { ...i, amount: parseFloat(editValue) } : i
    );
    setItems(updated);
    onCostsChange(updated);
    setEditingId(null);
  };

  const handleDelete = (id) => {
    const updated = items.filter(i => i.id !== id);
    setItems(updated);
    onCostsChange(updated);
  };

  const total = items.reduce((sum, item) => sum + (item.amount || 0), 0);

  return (
    <div className="space-y-4">
      {/* Quick Add Buttons */}
      <Card className="border-blue-100 bg-blue-50/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Häufige Kosten</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {COMMON_COSTS.map(template => (
              <Button
                key={template.name}
                variant="outline"
                size="sm"
                onClick={() => handleAddQuick(template)}
                className="text-xs"
              >
                + {template.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Cost List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>Kostenzeilen</span>
            <span className="text-lg font-bold text-purple-600">{total.toFixed(2)} €</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Reorder.Group values={items} onReorder={v => { setItems(v); onCostsChange(v); }} className="space-y-2">
            {items.map(item => (
              <Reorder.Item key={item.id} value={item} className="touch-manipulation">
                <div className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded border transition-colors group">
                  <GripVertical className="w-4 h-4 text-gray-400 group-hover:text-gray-600 cursor-grab" />
                  
                  <div className="flex-1">
                    <div className="font-medium text-sm">{item.name}</div>
                    <div className="text-xs text-gray-500">{item.category || 'Custom'} • {item.allocation_key}</div>
                  </div>

                  {editingId === item.id ? (
                    <div className="flex gap-1 items-center">
                      <Input
                        type="number"
                        step="0.01"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="w-24 h-8 text-sm"
                      />
                      <Button size="sm" variant="ghost" onClick={() => handleSaveEdit(item.id)}>
                        <Check className="w-4 h-4 text-green-600" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        <X className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="text-right font-semibold w-20">{item.amount.toFixed(2)} €</div>
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(item.id)}>
                        <Edit2 className="w-4 h-4 text-blue-600" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(item.id)}>
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </>
                  )}
                </div>
              </Reorder.Item>
            ))}
          </Reorder.Group>

          {items.length === 0 && (
            <div className="text-center py-6 text-gray-500">
              Keine Kostenzeilen. Nutzen Sie die Quick-Add Buttons oder fügen Sie custom ein.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Custom Add */}
      <Card className="border-green-100 bg-green-50/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Custom Kostenzeile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            placeholder="Name (z.B. 'Dachsanierung')"
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
          />
          <Input
            type="number"
            step="0.01"
            placeholder="Betrag"
            value={newItem.amount}
            onChange={(e) => setNewItem({ ...newItem, amount: e.target.value })}
          />
          <Select value={newItem.allocation_key} onValueChange={(v) => setNewItem({ ...newItem, allocation_key: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Verteilschlüssel" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sqm">Nach Quadratmetern</SelectItem>
              <SelectItem value="persons">Nach Personenanzahl</SelectItem>
              <SelectItem value="units">Nach Einheit</SelectItem>
              <SelectItem value="percent">Prozentual</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleAddCustom} className="w-full bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" />
            Hinzufügen
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}