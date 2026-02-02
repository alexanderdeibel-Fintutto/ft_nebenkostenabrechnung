import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Plus, Trash2, Edit, Zap, Check, AlertCircle, ArrowRight } from 'lucide-react';

export default function WorkflowAutomationBuilder() {
  const [automations, setAutomations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBuilder, setShowBuilder] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    trigger_type: 'document_created',
    actions: []
  });

  const triggerTypes = [
    { value: 'document_created', label: 'Dokument erstellt' },
    { value: 'document_updated', label: 'Dokument aktualisiert' },
    { value: 'tag_added', label: 'Tag hinzugefügt' },
    { value: 'category_changed', label: 'Kategorie geändert' },
    { value: 'access_requested', label: 'Zugriff angefordert' }
  ];

  const actionTypes = [
    { value: 'notify_users', label: 'Benachrichtige Nutzer' },
    { value: 'route_document', label: 'Leite Dokument weiter' },
    { value: 'set_tags', label: 'Setze Tags' },
    { value: 'share_document', label: 'Teile Dokument' },
    { value: 'create_version', label: 'Erstelle Version' },
    { value: 'archive', label: 'Archiviere' },
    { value: 'delete', label: 'Lösche' }
  ];

  useEffect(() => {
    loadAutomations();
  }, []);

  const loadAutomations = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.WorkflowAutomation.list('-created_date', 50);
      setAutomations(data || []);
    } catch (error) {
      console.error('Failed to load automations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAction = () => {
    setFormData({
      ...formData,
      actions: [...formData.actions, { action_type: 'notify_users', order: formData.actions.length + 1 }]
    });
  };

  const handleRemoveAction = (index) => {
    setFormData({
      ...formData,
      actions: formData.actions.filter((_, i) => i !== index)
    });
  };

  const handleSaveAutomation = async () => {
    if (!formData.name || formData.actions.length === 0) {
      alert('Bitte füllen Sie alle erforderlichen Felder aus');
      return;
    }

    try {
      if (editingId) {
        await base44.entities.WorkflowAutomation.update(editingId, formData);
      } else {
        await base44.entities.WorkflowAutomation.create(formData);
      }

      await loadAutomations();
      setShowBuilder(false);
      setEditingId(null);
      setFormData({ name: '', trigger_type: 'document_created', actions: [] });
    } catch (error) {
      console.error('Failed to save automation:', error);
    }
  };

  const handleEdit = (automation) => {
    setFormData(automation);
    setEditingId(automation.id);
    setShowBuilder(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Automation wirklich löschen?')) return;

    try {
      // Soft delete by marking inactive
      const automation = automations.find(a => a.id === id);
      if (automation) {
        await base44.entities.WorkflowAutomation.update(id, {
          is_active: false
        });
        await loadAutomations();
      }
    } catch (error) {
      console.error('Failed to delete automation:', error);
    }
  };

  const getTriggerLabel = (type) => {
    return triggerTypes.find(t => t.value === type)?.label || type;
  };

  const getActionLabel = (type) => {
    return actionTypes.find(a => a.value === type)?.label || type;
  };

  if (loading) {
    return <p className="text-xs text-gray-600">Lade Automationen...</p>;
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="font-semibold text-sm">Workflow-Automationen</h2>
        <Button
          onClick={() => {
            setShowBuilder(!showBuilder);
            setEditingId(null);
            setFormData({ name: '', trigger_type: 'document_created', actions: [] });
          }}
          className="text-xs h-7"
        >
          <Plus className="h-3 w-3 mr-1" />
          {showBuilder ? 'Abbrechen' : 'Neu'}
        </Button>
      </div>

      {/* Builder */}
      {showBuilder && (
        <Card className="border-blue-300 bg-blue-50">
          <CardContent className="p-3 space-y-3">
            <div>
              <label className="text-xs block mb-1 font-semibold">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="z.B. 'Rechnungen automatisch teilen'"
                className="w-full p-1.5 border rounded text-xs"
              />
            </div>

            <div>
              <label className="text-xs block mb-1 font-semibold">Trigger</label>
              <select
                value={formData.trigger_type}
                onChange={(e) => setFormData({...formData, trigger_type: e.target.value})}
                className="w-full p-1.5 border rounded text-xs"
              >
                {triggerTypes.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs block mb-2 font-semibold">Aktionen</label>
              <div className="space-y-2">
                {formData.actions.map((action, i) => (
                  <div key={i} className="flex gap-2 items-end">
                    <select
                      value={action.action_type}
                      onChange={(e) => {
                        const newActions = [...formData.actions];
                        newActions[i].action_type = e.target.value;
                        setFormData({...formData, actions: newActions});
                      }}
                      className="flex-1 p-1.5 border rounded text-xs"
                    >
                      {actionTypes.map(a => (
                        <option key={a.value} value={a.value}>{a.label}</option>
                      ))}
                    </select>
                    <Button
                      onClick={() => handleRemoveAction(i)}
                      variant="ghost"
                      className="text-xs h-7 px-2 text-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button
                onClick={handleAddAction}
                variant="outline"
                className="w-full text-xs h-7 mt-2"
              >
                <Plus className="h-3 w-3 mr-1" />
                Aktion hinzufügen
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleSaveAutomation}
                className="flex-1 text-xs h-7 bg-blue-600 hover:bg-blue-700"
              >
                <Check className="h-3 w-3 mr-1" />
                Speichern
              </Button>
              <Button
                onClick={() => setShowBuilder(false)}
                variant="outline"
                className="flex-1 text-xs h-7"
              >
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* List */}
      <div className="space-y-2">
        {automations.filter(a => a.is_active).length === 0 ? (
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-gray-600">Keine aktiven Automationen</p>
            </CardContent>
          </Card>
        ) : (
          automations.filter(a => a.is_active).map((automation) => (
            <Card key={automation.id} className="border-l-4 border-l-purple-600">
              <CardContent className="p-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-xs">{automation.name}</h3>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Trigger: {getTriggerLabel(automation.trigger_type)}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      onClick={() => handleEdit(automation)}
                      variant="ghost"
                      className="text-xs h-6 px-2"
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button
                      onClick={() => handleDelete(automation.id)}
                      variant="ghost"
                      className="text-xs h-6 px-2 text-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Actions Flow */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {automation.actions?.map((action, i) => (
                    <React.Fragment key={i}>
                      <Badge variant="secondary" className="text-xs">
                        {getActionLabel(action.action_type)}
                      </Badge>
                      {i < automation.actions.length - 1 && (
                        <ArrowRight className="h-3 w-3 text-gray-400" />
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-1 mt-2 text-xs">
                  <div className="bg-green-50 p-1 rounded">
                    <p className="text-gray-600">Ausführungen</p>
                    <p className="font-bold text-green-700">{automation.execution_count || 0}</p>
                  </div>
                  <div className="bg-red-50 p-1 rounded">
                    <p className="text-gray-600">Fehler</p>
                    <p className="font-bold text-red-700">{automation.error_count || 0}</p>
                  </div>
                  <div className="bg-blue-50 p-1 rounded">
                    <p className="text-gray-600">Aktiv</p>
                    <Badge className="bg-green-100 text-green-800 text-xs">Ja</Badge>
                  </div>
                </div>

                {automation.last_error && (
                  <div className="p-1.5 bg-red-50 rounded mt-2 flex gap-2">
                    <AlertCircle className="h-3 w-3 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-red-700">{automation.last_error}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Summary */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50">
        <CardContent className="p-2">
          <div className="grid grid-cols-3 gap-2 text-xs text-center">
            <div>
              <p className="text-gray-600">Total</p>
              <p className="font-bold text-purple-600">{automations.filter(a => a.is_active).length}</p>
            </div>
            <div>
              <p className="text-gray-600">Total Runs</p>
              <p className="font-bold text-blue-600">
                {automations.reduce((sum, a) => sum + (a.execution_count || 0), 0)}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Fehler</p>
              <p className="font-bold text-red-600">
                {automations.reduce((sum, a) => sum + (a.error_count || 0), 0)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}