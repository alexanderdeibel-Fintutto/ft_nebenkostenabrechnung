import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

const VALIDATION_TYPES = [
  { value: 'regex', label: 'Regex-Pattern' },
  { value: 'range', label: 'Zahlenbereich' },
  { value: 'format', label: 'Format (Datum, Email)' },
  { value: 'lookup', label: 'Werteliste' }
];

export default function OCRValidationRuleManager() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [formData, setFormData] = useState({
    rule_name: '',
    field_name: '',
    validation_type: 'regex',
    validation_pattern: '',
    correction_rules: [],
    min_confidence: 0.7,
    priority: 0,
    is_active: true
  });

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      const data = await base44.entities.OCRValidationRule.list();
      setRules(data || []);
    } catch (err) {
      toast.error('Regeln konnten nicht geladen werden');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.rule_name || !formData.field_name || !formData.validation_pattern) {
      toast.error('Bitte alle Pflichtfelder ausfüllen');
      return;
    }

    try {
      if (editingRule) {
        await base44.entities.OCRValidationRule.update(editingRule.id, formData);
        toast.success('Regel aktualisiert');
      } else {
        await base44.entities.OCRValidationRule.create(formData);
        toast.success('Regel erstellt');
      }
      
      setShowForm(false);
      setEditingRule(null);
      setFormData({
        rule_name: '',
        field_name: '',
        validation_type: 'regex',
        validation_pattern: '',
        correction_rules: [],
        min_confidence: 0.7,
        priority: 0,
        is_active: true
      });
      
      loadRules();
    } catch (err) {
      toast.error('Fehler beim Speichern');
    }
  };

  const handleDelete = async (ruleId) => {
    if (!confirm('Regel wirklich löschen?')) return;
    
    try {
      await base44.entities.OCRValidationRule.delete(ruleId);
      setRules(rules.filter(r => r.id !== ruleId));
      toast.success('Regel gelöscht');
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  if (loading) return <div className="text-center py-8">Lade Regeln...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">OCR-Validierungsregeln</h2>
        <Button onClick={() => {
          setEditingRule(null);
          setShowForm(!showForm);
        }}>
          <Plus className="w-4 h-4 mr-2" />
          Neue Regel
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingRule ? 'Regel bearbeiten' : 'Neue Validierungsregel'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Regelname"
              value={formData.rule_name}
              onChange={(e) => setFormData({ ...formData, rule_name: e.target.value })}
            />
            
            <Input
              placeholder="Feldname (z.B. meter_number)"
              value={formData.field_name}
              onChange={(e) => setFormData({ ...formData, field_name: e.target.value })}
            />

            <Select value={formData.validation_type} onValueChange={(v) => setFormData({ ...formData, validation_type: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VALIDATION_TYPES.map(t => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Textarea
              placeholder="Validierungsmuster (z.B. Regex, Zahlenbereich)"
              value={formData.validation_pattern}
              onChange={(e) => setFormData({ ...formData, validation_pattern: e.target.value })}
              rows={2}
            />

            <Input
              type="number"
              min="0"
              max="1"
              step="0.1"
              placeholder="Min. Konfidenz"
              value={formData.min_confidence}
              onChange={(e) => setFormData({ ...formData, min_confidence: parseFloat(e.target.value) })}
            />

            <Input
              type="number"
              placeholder="Priorität"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
            />

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                id="active"
              />
              <label htmlFor="active">Aktiv</label>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} className="flex-1">Speichern</Button>
              <Button onClick={() => setShowForm(false)} variant="outline" className="flex-1">Abbrechen</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {rules.map(rule => (
          <Card key={rule.id}>
            <CardContent className="pt-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium">{rule.rule_name}</h3>
                  <p className="text-sm text-gray-600">{rule.field_name} • {rule.validation_type}</p>
                  <p className="text-xs text-gray-500 mt-1">{rule.validation_pattern}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => {
                    setEditingRule(rule);
                    setFormData(rule);
                    setShowForm(true);
                  }}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(rule.id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}