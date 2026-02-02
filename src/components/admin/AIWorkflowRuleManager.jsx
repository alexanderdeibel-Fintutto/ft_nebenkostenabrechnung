import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Zap, Plus, Edit, Trash2, Activity } from 'lucide-react';
import { toast } from 'sonner';

const TRIGGER_TYPES = [
  { value: 'budget_threshold', label: 'Budget-Schwelle erreicht' },
  { value: 'document_classification', label: 'Dokument klassifiziert' },
  { value: 'cost_anomaly', label: 'Kostenabweichung' },
  { value: 'feature_usage', label: 'Feature-Nutzung' }
];

const ACTION_TYPES = [
  { value: 'send_email', label: '📧 E-Mail senden' },
  { value: 'send_slack', label: '💬 Slack-Nachricht' },
  { value: 'create_task', label: '✓ Task erstellen' },
  { value: 'escalate', label: '⚠️ Eskalieren' },
  { value: 'log_event', label: '📝 Ereignis protokollieren' }
];

export default function AIWorkflowRuleManager() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    trigger_type: 'budget_threshold',
    trigger_condition: '',
    actions: [{ action_type: 'send_email', recipients: '', message_template: '' }]
  });

  useEffect(() => {
    loadRules();
  }, []);

  async function loadRules() {
    try {
      const data = await base44.entities.AIWorkflowRule.list();
      setRules(data || []);
    } catch (error) {
      toast.error('Fehler beim Laden');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!formData.name?.trim()) {
      toast.error('Bitte füllen Sie alle Felder aus');
      return;
    }

    try {
      const actions = formData.actions.map(a => ({
        action_type: a.action_type,
        recipients: a.recipients?.split(',').map(r => r.trim()).filter(Boolean),
        message_template: a.message_template
      }));

      const triggerCondition = formData.trigger_type === 'budget_threshold'
        ? { threshold: parseInt(formData.trigger_condition), type: 'percentage' }
        : { value: formData.trigger_condition };

      const data = {
        name: formData.name,
        description: formData.description,
        trigger_type: formData.trigger_type,
        trigger_condition: triggerCondition,
        actions
      };

      if (editingId) {
        await base44.entities.AIWorkflowRule.update(editingId, data);
        toast.success('Regel aktualisiert');
      } else {
        await base44.entities.AIWorkflowRule.create(data);
        toast.success('Regel erstellt');
      }
      loadRules();
      setOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Fehler beim Speichern');
      console.error(error);
    }
  }

  function resetForm() {
    setFormData({
      name: '',
      description: '',
      trigger_type: 'budget_threshold',
      trigger_condition: '',
      actions: [{ action_type: 'send_email', recipients: '', message_template: '' }]
    });
    setEditingId(null);
  }

  async function handleDelete(id) {
    if (!confirm('Diese Regel wirklich löschen?')) return;
    try {
      await base44.entities.AIWorkflowRule.delete(id);
      toast.success('Regel gelöscht');
      loadRules();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  }

  if (loading) return <Card><CardContent className="p-6">Lädt...</CardContent></Card>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Workflow-Regeln
        </h2>
        <Button onClick={() => { setOpen(true); resetForm(); }}>
          <Plus className="w-4 h-4 mr-2" /> Neue Regel
        </Button>
      </div>

      {/* Rules Table */}
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Trigger</th>
                <th className="p-3 text-left">Aktionen</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-right">Aktionen</th>
              </tr>
            </thead>
            <tbody>
              {rules.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-gray-500">Keine Regeln vorhanden</td>
                </tr>
              ) : (
                rules.map(rule => (
                  <tr key={rule.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">
                      <div>
                        <div className="font-medium">{rule.name}</div>
                        <div className="text-xs text-gray-500">{rule.description}</div>
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge variant="outline">
                        {TRIGGER_TYPES.find(t => t.value === rule.trigger_type)?.label}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1 flex-wrap">
                        {rule.actions?.map((a, i) => (
                          <Badge key={i} className="bg-blue-600">
                            {ACTION_TYPES.find(at => at.value === a.action_type)?.label}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">
                      {rule.is_active ? (
                        <Badge className="bg-green-600">Aktiv</Badge>
                      ) : (
                        <Badge variant="outline">Inaktiv</Badge>
                      )}
                    </td>
                    <td className="p-3 text-right flex gap-2 justify-end">
                      <Button size="sm" variant="ghost" onClick={() => {
                        setEditingId(rule.id);
                        setFormData({
                          name: rule.name,
                          description: rule.description,
                          trigger_type: rule.trigger_type,
                          trigger_condition: rule.trigger_condition?.threshold || '',
                          actions: rule.actions || []
                        });
                        setOpen(true);
                      }}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(rule.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Regel bearbeiten' : 'Neue Regel'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="z.B. Budget-Warnung bei 80%"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Beschreibung</label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Trigger-Typ</label>
              <Select value={formData.trigger_type} onValueChange={(v) => setFormData({...formData, trigger_type: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TRIGGER_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Trigger-Bedingung</label>
              <Input
                value={formData.trigger_condition}
                onChange={(e) => setFormData({...formData, trigger_condition: e.target.value})}
                placeholder={formData.trigger_type === 'budget_threshold' ? 'z.B. 80' : 'Bedingung'}
              />
            </div>

            <div className="border-t pt-4">
              <h3 className="font-medium mb-2">Aktionen</h3>
              {formData.actions.map((action, i) => (
                <div key={i} className="p-3 bg-gray-50 rounded mb-2 space-y-2">
                  <Select value={action.action_type} onValueChange={(v) => {
                    const newActions = [...formData.actions];
                    newActions[i].action_type = v;
                    setFormData({...formData, actions: newActions});
                  }}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ACTION_TYPES.map(a => (
                        <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Empfänger (kommagetrennt)"
                    value={action.recipients}
                    onChange={(e) => {
                      const newActions = [...formData.actions];
                      newActions[i].recipients = e.target.value;
                      setFormData({...formData, actions: newActions});
                    }}
                  />
                  <Textarea
                    placeholder="Nachrichtentemplate"
                    value={action.message_template}
                    onChange={(e) => {
                      const newActions = [...formData.actions];
                      newActions[i].message_template = e.target.value;
                      setFormData({...formData, actions: newActions});
                    }}
                    className="h-20"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Abbrechen</Button>
              <Button onClick={handleSave}>Speichern</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}