import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Save } from 'lucide-react';

const TRIGGER_TYPES = [
  { value: 'budget_threshold', label: 'Budget-Schwelle überschritten' },
  { value: 'cost_anomaly', label: 'Kosten-Anomalie erkannt' },
  { value: 'document_classification', label: 'Dokument klassifiziert' },
  { value: 'feature_usage', label: 'Feature-Nutzung erreicht Limit' }
];

const ACTION_TYPES = [
  { value: 'send_email', label: '📧 E-Mail senden' },
  { value: 'send_slack', label: '💬 Slack-Nachricht' },
  { value: 'create_task', label: '📋 Task erstellen' },
  { value: 'escalate', label: '⚠️ Eskalieren' },
  { value: 'log_event', label: '📝 Event loggen' }
];

export default function AIWorkflowRuleBuilder({ onSave, initialRule = null }) {
  const [rule, setRule] = useState(initialRule || {
    name: '',
    description: '',
    trigger_type: '',
    trigger_condition: {},
    actions: [],
    is_active: true
  });

  const [currentAction, setCurrentAction] = useState({
    action_type: '',
    recipients: [],
    message_template: ''
  });

  const [newRecipient, setNewRecipient] = useState('');

  const handleAddAction = () => {
    if (!currentAction.action_type) return;
    
    setRule({
      ...rule,
      actions: [...rule.actions, { ...currentAction }]
    });
    setCurrentAction({
      action_type: '',
      recipients: [],
      message_template: ''
    });
  };

  const handleRemoveAction = (idx) => {
    setRule({
      ...rule,
      actions: rule.actions.filter((_, i) => i !== idx)
    });
  };

  const handleAddRecipient = () => {
    if (!newRecipient) return;
    
    setCurrentAction({
      ...currentAction,
      recipients: [...currentAction.recipients, newRecipient]
    });
    setNewRecipient('');
  };

  const handleRemoveRecipient = (idx) => {
    setCurrentAction({
      ...currentAction,
      recipients: currentAction.recipients.filter((_, i) => i !== idx)
    });
  };

  const handleTriggerConditionChange = (key, value) => {
    setRule({
      ...rule,
      trigger_condition: {
        ...rule.trigger_condition,
        [key]: value
      }
    });
  };

  const triggerType = TRIGGER_TYPES.find(t => t.value === rule.trigger_type);

  return (
    <div className="space-y-6">
      {/* Grunddaten */}
      <Card>
        <CardHeader>
          <CardTitle>Regel-Grunddaten</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Regelname *</label>
            <Input
              value={rule.name}
              onChange={(e) => setRule({ ...rule, name: e.target.value })}
              placeholder="z.B. Budget überschritten - Benachrichtigung"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Beschreibung</label>
            <Textarea
              value={rule.description}
              onChange={(e) => setRule({ ...rule, description: e.target.value })}
              placeholder="Was macht diese Regel?"
              rows={3}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={rule.is_active}
              onChange={(e) => setRule({ ...rule, is_active: e.target.checked })}
              id="active"
              className="w-4 h-4"
            />
            <label htmlFor="active" className="text-sm font-medium">
              Regel aktivieren
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Trigger */}
      <Card>
        <CardHeader>
          <CardTitle>Trigger-Bedingung</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Trigger-Typ *</label>
            <Select value={rule.trigger_type} onValueChange={(value) => setRule({ ...rule, trigger_type: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Wähle Trigger-Typ" />
              </SelectTrigger>
              <SelectContent>
                {TRIGGER_TYPES.map(t => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {rule.trigger_type === 'budget_threshold' && (
            <div>
              <label className="block text-sm font-medium mb-2">Budget-Schwelle (%) *</label>
              <Input
                type="number"
                min="0"
                max="100"
                value={rule.trigger_condition.threshold || 80}
                onChange={(e) => handleTriggerConditionChange('threshold', parseInt(e.target.value))}
              />
            </div>
          )}

          {rule.trigger_type === 'document_classification' && (
            <div>
              <label className="block text-sm font-medium mb-2">Klassifizierung</label>
              <Input
                value={rule.trigger_condition.classification || ''}
                onChange={(e) => handleTriggerConditionChange('classification', e.target.value)}
                placeholder="z.B. urgent, critical"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Aktionen */}
      <Card>
        <CardHeader>
          <CardTitle>Aktionen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Bestehende Aktionen */}
          <div className="space-y-2">
            {rule.actions.map((action, idx) => (
              <div key={idx} className="p-3 bg-slate-50 rounded border flex justify-between items-start">
                <div className="flex-1">
                  <div className="font-medium">
                    {ACTION_TYPES.find(a => a.value === action.action_type)?.label}
                  </div>
                  {action.recipients?.length > 0 && (
                    <div className="text-xs text-gray-600 mt-1">
                      {action.recipients.join(', ')}
                    </div>
                  )}
                  {action.message_template && (
                    <div className="text-xs text-gray-600 mt-1 truncate">
                      {action.message_template}
                    </div>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleRemoveAction(idx)}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>

          {/* Neue Aktion */}
          <div className="border-t pt-4">
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-2">Aktionstyp</label>
                <Select value={currentAction.action_type} onValueChange={(value) => setCurrentAction({ ...currentAction, action_type: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Wähle Aktion" />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTION_TYPES.map(a => (
                      <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {['send_email', 'send_slack', 'create_task'].includes(currentAction.action_type) && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {currentAction.action_type === 'send_email' && 'E-Mail-Adressen'}
                    {currentAction.action_type === 'send_slack' && 'Slack-Kanäle'}
                    {currentAction.action_type === 'create_task' && 'Assignee'}
                  </label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={newRecipient}
                      onChange={(e) => setNewRecipient(e.target.value)}
                      placeholder={currentAction.action_type === 'send_slack' ? '#channel' : 'email@example.com'}
                    />
                    <Button onClick={handleAddRecipient} size="sm">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {currentAction.recipients.map((r, idx) => (
                      <Badge key={idx} variant="outline">
                        {r}
                        <button onClick={() => handleRemoveRecipient(idx)} className="ml-2">
                          ✕
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {['send_email', 'send_slack'].includes(currentAction.action_type) && (
                <div>
                  <label className="block text-sm font-medium mb-2">Nachrichtenvorlage</label>
                  <Textarea
                    value={currentAction.message_template}
                    onChange={(e) => setCurrentAction({ ...currentAction, message_template: e.target.value })}
                    placeholder="Nutze {{variable}} für dynamischen Inhalt"
                    rows={3}
                  />
                </div>
              )}

              <Button onClick={handleAddAction} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Aktion hinzufügen
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <Button
        onClick={() => onSave(rule)}
        disabled={!rule.name || !rule.trigger_type || rule.actions.length === 0}
        className="w-full"
      >
        <Save className="w-4 h-4 mr-2" />
        Regel speichern
      </Button>
    </div>
  );
}