import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const DOCUMENT_TYPES = [
  'lease_contract', 'inspection_report', 'maintenance_log', 'certificate', 'invoice', 'insurance', 'permit'
];

const TRIGGER_TYPES = [
  { value: 'on_upload', label: 'Bei Upload' },
  { value: 'on_status_change', label: 'Bei Statusänderung' },
  { value: 'on_approval', label: 'Bei Genehmigung' }
];

const ACTION_TYPES = [
  { value: 'set_status', label: 'Status setzen' },
  { value: 'initiate_workflow', label: 'Workflow initiieren' },
  { value: 'send_notification', label: 'Benachrichtigung senden' },
  { value: 'sync_external', label: 'Zu externem System synchronisieren' },
  { value: 'create_task', label: 'Task erstellen' }
];

export default function DocumentAutomationRuleManager() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    trigger_type: 'on_upload',
    document_types: [],
    target_status: '',
    actions: [{ action_type: 'set_status', parameters: { status: 'review' } }]
  });

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      const rulesList = await base44.entities.DocumentAutomationRule.list();
      setRules(rulesList || []);
    } catch (error) {
      console.error('Error loading rules:', error);
      toast.error('Fehler beim Laden der Regeln');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.name || formData.document_types.length === 0 || formData.actions.length === 0) {
      toast.error('Bitte füllen Sie alle erforderlichen Felder aus');
      return;
    }

    try {
      if (editingRule) {
        await base44.entities.DocumentAutomationRule.update(editingRule.id, formData);
        toast.success('Regel aktualisiert');
      } else {
        await base44.entities.DocumentAutomationRule.create(formData);
        toast.success('Regel erstellt');
      }
      loadRules();
      setShowForm(false);
      resetForm();
    } catch (error) {
      console.error('Error saving rule:', error);
      toast.error('Fehler beim Speichern der Regel');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Diese Regel wirklich löschen?')) return;
    try {
      await base44.entities.DocumentAutomationRule.delete(id);
      setRules(rules.filter(r => r.id !== id));
      toast.success('Regel gelöscht');
    } catch (error) {
      console.error('Error deleting rule:', error);
      toast.error('Fehler beim Löschen');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      trigger_type: 'on_upload',
      document_types: [],
      target_status: '',
      actions: [{ action_type: 'set_status', parameters: { status: 'review' } }]
    });
    setEditingRule(null);
  };

  const openEdit = (rule) => {
    setEditingRule(rule);
    setFormData(rule);
    setShowForm(true);
  };

  if (loading) {
    return <div className="text-gray-500 text-sm">Wird geladen...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm">Automatisierungsregeln</h3>
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1">
              <Plus className="w-3 h-3" />
              Regel erstellen
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingRule ? 'Regel bearbeiten' : 'Neue Regel'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 p-4">
              <div>
                <label className="block text-sm font-medium mb-1">Regelname</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="z.B. Mietverträge automatisch überprüfen"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Trigger</label>
                <Select value={formData.trigger_type} onValueChange={(value) => setFormData({ ...formData, trigger_type: value })}>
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
                <label className="block text-sm font-medium mb-2">Dokumenttypen</label>
                <div className="grid grid-cols-2 gap-2">
                  {DOCUMENT_TYPES.map(type => (
                    <label key={type} className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={formData.document_types.includes(type)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({
                              ...formData,
                              document_types: [...formData.document_types, type]
                            });
                          } else {
                            setFormData({
                              ...formData,
                              document_types: formData.document_types.filter(t => t !== type)
                            });
                          }
                        }}
                        className="w-3 h-3"
                      />
                      {type}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Aktion</label>
                <Select 
                  value={formData.actions[0]?.action_type || 'set_status'} 
                  onValueChange={(value) => {
                    const newActions = [...formData.actions];
                    newActions[0] = { action_type: value, parameters: {} };
                    setFormData({ ...formData, actions: newActions });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTION_TYPES.map(a => (
                      <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {formData.actions[0]?.action_type === 'set_status' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Zielstatus</label>
                  <Select 
                    value={formData.actions[0]?.parameters?.status || 'review'}
                    onValueChange={(value) => {
                      const newActions = [...formData.actions];
                      newActions[0].parameters.status = value;
                      setFormData({ ...formData, actions: newActions });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="review">Zur Überprüfung</SelectItem>
                      <SelectItem value="approved">Genehmigt</SelectItem>
                      <SelectItem value="rejected">Abgelehnt</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex gap-2 justify-end pt-4">
                <Button variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>
                  Abbrechen
                </Button>
                <Button onClick={handleSave}>
                  {editingRule ? 'Aktualisieren' : 'Erstellen'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {rules.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-gray-500 text-sm">
            Keine Automatisierungsregeln konfiguriert
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {rules.map(rule => (
            <Card key={rule.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm">{rule.name}</h4>
                    <div className="text-xs text-gray-500 mt-1 space-y-1">
                      <p>Trigger: {TRIGGER_TYPES.find(t => t.value === rule.trigger_type)?.label}</p>
                      <p>Dokumenttypen: {rule.document_types.join(', ')}</p>
                      <p>Aktionen: {rule.actions.map(a => ACTION_TYPES.find(at => at.value === a.action_type)?.label).join(', ')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8"
                      onClick={() => openEdit(rule)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8 text-red-600"
                      onClick={() => handleDelete(rule.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}