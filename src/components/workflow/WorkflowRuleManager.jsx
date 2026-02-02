import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Trash2, Edit2, Play, Pause, Zap, AlertTriangle,
  Tag, Archive, Bell, FolderPlus, CheckSquare, Share2, X, Globe, Code
} from 'lucide-react';

const TRIGGER_TYPES = [
  { value: 'scenario_created', label: 'Szenario erstellt', icon: Plus },
  { value: 'scenario_updated', label: 'Szenario aktualisiert', icon: Edit2 },
  { value: 'metric_threshold', label: 'Metrik-Schwellwert', icon: AlertTriangle },
  { value: 'market_data_change', label: 'Marktdaten ändern sich', icon: Globe }
];

const METRICS = [
  { value: 'nettoRendite', label: 'Netto-Rendite (%)' },
  { value: 'bruttoRendite_gesamt', label: 'Brutto-Rendite (%)' },
  { value: 'cashflow_jaehrlich', label: 'Cashflow/Jahr (€)' },
  { value: 'eigenkapitalrendite', label: 'Eigenkapitalrendite (%)' },
  { value: 'kaufpreis', label: 'Kaufpreis (€)' },
  { value: 'gesamtinvestition', label: 'Gesamtinvestition (€)' }
];

const OPERATORS = [
  { value: 'greater_than', label: '>' },
  { value: 'less_than', label: '<' },
  { value: 'equals', label: '=' },
  { value: 'between', label: 'zwischen' }
];

const ACTION_TYPES = [
  { value: 'archive', label: 'Archivieren', icon: Archive, color: 'orange' },
  { value: 'notify', label: 'Benachrichtigen', icon: Bell, color: 'blue' },
  { value: 'tag', label: 'Tag hinzufügen', icon: Tag, color: 'purple' },
  { value: 'move_folder', label: 'In Ordner', icon: FolderPlus, color: 'green' },
  { value: 'create_task', label: 'Aufgabe erstellen', icon: CheckSquare, color: 'indigo' },
  { value: 'share', label: 'Teilen', icon: Share2, color: 'pink' },
  { value: 'external_api', label: 'Externe API', icon: Zap, color: 'red' },
  { value: 'webhook', label: 'Webhook', icon: Zap, color: 'red' }
];

export default function WorkflowRuleManager() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editRule, setEditRule] = useState(null);
  const [testRule, setTestRule] = useState(null);
  const [showTemplates, setShowTemplates] = useState(false);

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      const data = await base44.entities.WorkflowRule.list('-priority');
      setRules(data);
    } catch (error) {
      console.error('Error loading rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (rule) => {
    try {
      await base44.entities.WorkflowRule.update(rule.id, {
        is_active: !rule.is_active
      });
      setRules(rules.map(r => r.id === rule.id ? { ...r, is_active: !r.is_active } : r));
    } catch (error) {
      console.error('Error toggling rule:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Regel wirklich löschen?')) return;
    try {
      await base44.entities.WorkflowRule.delete(id);
      setRules(rules.filter(r => r.id !== id));
    } catch (error) {
      console.error('Error deleting rule:', error);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-600" />
              Workflow-Automatisierung
            </CardTitle>
            <div className="flex gap-2">
              <Button onClick={() => setShowTemplates(true)} variant="outline">
                <Layers className="w-4 h-4 mr-2" />
                Templates
              </Button>
              <Button onClick={() => setShowCreateModal(true)} className="bg-indigo-600">
                <Plus className="w-4 h-4 mr-2" />
                Neue Regel
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-gray-500">Lade Regeln...</p>
          ) : rules.length === 0 ? (
            <div className="text-center py-8">
              <Zap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">Noch keine Workflow-Regeln</p>
              <p className="text-sm text-gray-500 mt-1">
                Erstelle Regeln, um Aktionen automatisch auszuführen
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {rules.map(rule => {
                const triggerType = TRIGGER_TYPES.find(t => t.value === rule.trigger_type);
                return (
                  <div
                    key={rule.id}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      rule.is_active
                        ? 'bg-white border-indigo-200'
                        : 'bg-gray-50 border-gray-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-gray-900">{rule.name}</h4>
                          <Badge variant="outline" className="text-xs">
                            {triggerType?.label}
                          </Badge>
                          {rule.is_active ? (
                            <Badge className="bg-green-100 text-green-700">Aktiv</Badge>
                          ) : (
                            <Badge variant="outline">Pausiert</Badge>
                          )}
                        </div>
                        {rule.description && (
                          <p className="text-sm text-gray-600">{rule.description}</p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          onClick={() => handleToggle(rule)}
                          size="sm"
                          variant="outline"
                          title={rule.is_active ? 'Pausieren' : 'Aktivieren'}
                        >
                          {rule.is_active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </Button>
                        <Button
                          onClick={() => setTestRule(rule)}
                          size="sm"
                          variant="outline"
                          title="Testen"
                        >
                          <TestTube className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => {
                            setEditRule(rule);
                            setShowCreateModal(true);
                          }}
                          size="sm"
                          variant="outline"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleDelete(rule.id)}
                          size="sm"
                          variant="outline"
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-2">Bedingungen</h5>
                        <div className="space-y-1">
                          {rule.trigger_type === 'market_data_change' && rule.market_trigger_config && (
                            <div className="text-sm text-gray-600 bg-purple-50 rounded px-2 py-1">
                              {rule.market_trigger_config.region} - {rule.market_trigger_config.data_type}: ±{rule.market_trigger_config.change_threshold}%
                            </div>
                          )}
                          {rule.conditions.map((cond, idx) => {
                            const metric = METRICS.find(m => m.value === cond.metric);
                            const operator = OPERATORS.find(o => o.value === cond.operator);
                            return (
                              <div key={idx} className="text-sm text-gray-600 bg-gray-50 rounded px-2 py-1">
                                <span>{metric?.label} {operator?.label} {cond.value}</span>
                                {cond.operator === 'between' && ` - ${cond.value_max}`}
                                {cond.logic_operator && idx < rule.conditions.length - 1 && (
                                  <span className="ml-1 font-bold text-indigo-600">{cond.logic_operator}</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-2">Aktionen</h5>
                        <div className="flex flex-wrap gap-1">
                          {rule.actions.map((action, idx) => {
                            const actionType = ACTION_TYPES.find(a => a.value === action.action_type);
                            const Icon = actionType?.icon || Zap;
                            return (
                              <Badge key={idx} variant="outline" className="text-xs">
                                <Icon className="w-3 h-3 mr-1" />
                                {actionType?.label}
                              </Badge>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {rule.execution_count > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
                        <span>Ausgeführt: {rule.execution_count}x</span>
                        {rule.last_executed && (
                          <span>
                            Zuletzt: {new Date(rule.last_executed).toLocaleString('de-DE')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {showCreateModal && (
        <CreateRuleModal
          rule={editRule}
          onClose={() => {
            setShowCreateModal(false);
            setEditRule(null);
          }}
          onSave={() => {
            setShowCreateModal(false);
            setEditRule(null);
            loadRules();
          }}
        />
      )}

      {testRule && (
        <WorkflowTestMode
          rule={testRule}
          onClose={() => setTestRule(null)}
        />
      )}

      {showTemplates && (
        <WorkflowTemplates
          onClose={() => {
            setShowTemplates(false);
            loadRules();
          }}
        />
      )}
    </div>
  );
}

function CreateRuleModal({ rule, onClose, onSave }) {
  const [name, setName] = useState(rule?.name || '');
  const [description, setDescription] = useState(rule?.description || '');
  const [triggerType, setTriggerType] = useState(rule?.trigger_type || 'scenario_created');
  const [conditions, setConditions] = useState(rule?.conditions || [
    { metric: 'nettoRendite', operator: 'greater_than', value: 5 }
  ]);
  const [actions, setActions] = useState(rule?.actions || []);
  const [priority, setPriority] = useState(rule?.priority || 50);
  const [marketConfig, setMarketConfig] = useState(rule?.market_trigger_config || {
    region: 'Bayern',
    data_type: 'rent_prices',
    change_threshold: 2,
    change_direction: 'any'
  });
  const [saving, setSaving] = useState(false);

  const addCondition = () => {
    setConditions([...conditions, { 
      metric: 'nettoRendite', 
      operator: 'greater_than', 
      value: 0,
      logic_operator: 'AND'
    }]);
  };

  const removeCondition = (index) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const updateCondition = (index, field, value) => {
    const updated = [...conditions];
    updated[index] = { ...updated[index], [field]: value };
    setConditions(updated);
  };

  const updateMarketConfig = (field, value) => {
    setMarketConfig({ ...marketConfig, [field]: value });
  };

  const addAction = (actionType) => {
    const defaultParams = {
      archive: {},
      notify: { title: 'Workflow-Benachrichtigung', message: 'Eine Regel wurde ausgelöst' },
      tag: { tags: ['automatisch'] },
      move_folder: { folder: 'Archiv' },
      create_task: { title: 'Neue Aufgabe', priority: 'mittel' },
      share: { email: '', permission: 'view' }
    };

    setActions([...actions, { action_type: actionType, parameters: defaultParams[actionType] || {} }]);
  };

  const removeAction = (index) => {
    setActions(actions.filter((_, i) => i !== index));
  };

  const updateActionParameter = (index, key, value) => {
    const updated = [...actions];
    updated[index].parameters = { ...updated[index].parameters, [key]: value };
    setActions(updated);
  };

  const handleSave = async () => {
    if (!name.trim() || actions.length === 0) {
      alert('Bitte fülle alle erforderlichen Felder aus');
      return;
    }

    // For non-market triggers, conditions are required
    if (triggerType !== 'market_data_change' && conditions.length === 0) {
      alert('Bitte füge mindestens eine Bedingung hinzu');
      return;
    }

    setSaving(true);
    try {
      const data = {
        name: name.trim(),
        description: description.trim(),
        trigger_type: triggerType,
        conditions: triggerType === 'market_data_change' ? [] : conditions,
        actions,
        priority,
        is_active: true
      };

      if (triggerType === 'market_data_change') {
        data.market_trigger_config = marketConfig;
      }

      if (rule) {
        await base44.entities.WorkflowRule.update(rule.id, data);
      } else {
        await base44.entities.WorkflowRule.create(data);
      }

      onSave();
    } catch (error) {
      console.error('Error saving rule:', error);
      alert('Fehler beim Speichern: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">{rule ? 'Regel bearbeiten' : 'Neue Workflow-Regel'}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="z.B. Hohe Rendite automatisch archivieren"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">Beschreibung</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">Auslöser *</label>
            <select
              value={triggerType}
              onChange={(e) => setTriggerType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              {TRIGGER_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* Market Trigger Config */}
          {triggerType === 'market_data_change' && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-3 mb-6">
              <h3 className="font-semibold text-purple-900">Marktdaten-Konfiguration</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1 block">Region</label>
                  <select
                    value={marketConfig.region}
                    onChange={(e) => updateMarketConfig('region', e.target.value)}
                    className="w-full px-3 py-2 border border-purple-300 rounded text-sm"
                  >
                    {['Bayern', 'Berlin', 'NRW', 'BW', 'Hessen'].map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1 block">Datentyp</label>
                  <select
                    value={marketConfig.data_type}
                    onChange={(e) => updateMarketConfig('data_type', e.target.value)}
                    className="w-full px-3 py-2 border border-purple-300 rounded text-sm"
                  >
                    <option value="rent_prices">Mietpreise</option>
                    <option value="property_prices">Kaufpreise</option>
                    <option value="market_trend">Markttrends</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1 block">Richtung</label>
                  <select
                    value={marketConfig.change_direction}
                    onChange={(e) => updateMarketConfig('change_direction', e.target.value)}
                    className="w-full px-3 py-2 border border-purple-300 rounded text-sm"
                  >
                    <option value="any">Beliebig</option>
                    <option value="increase">Steigerung</option>
                    <option value="decrease">Senkung</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1 block">Schwellwert (%)</label>
                  <input
                    type="number"
                    value={marketConfig.change_threshold}
                    onChange={(e) => updateMarketConfig('change_threshold', parseFloat(e.target.value))}
                    className="w-full px-3 py-2 border border-purple-300 rounded text-sm"
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Conditions */}
          {triggerType !== 'market_data_change' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-gray-900">Bedingungen *</label>
                <Button onClick={addCondition} size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  Bedingung
                </Button>
              </div>
              <div className="space-y-2">
                {conditions.map((cond, idx) => (
                  <div key={idx} className="bg-gray-50 p-3 rounded-lg space-y-2">
                    <div className="flex gap-2 items-center">
                      <select
                        value={cond.metric}
                        onChange={(e) => updateCondition(idx, 'metric', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                      >
                        {METRICS.map(m => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                      <select
                        value={cond.operator}
                        onChange={(e) => updateCondition(idx, 'operator', e.target.value)}
                        className="w-24 px-3 py-2 border border-gray-300 rounded text-sm"
                      >
                        {OPERATORS.map(o => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={cond.value}
                        onChange={(e) => updateCondition(idx, 'value', parseFloat(e.target.value))}
                        className="w-24 px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                      {cond.operator === 'between' && (
                        <input
                          type="number"
                          value={cond.value_max || 0}
                          onChange={(e) => updateCondition(idx, 'value_max', parseFloat(e.target.value))}
                          className="w-24 px-3 py-2 border border-gray-300 rounded text-sm"
                          placeholder="Max"
                        />
                      )}
                      <Button onClick={() => removeCondition(idx)} size="sm" variant="outline" className="text-red-600">
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    {idx < conditions.length - 1 && (
                      <select
                        value={cond.logic_operator || 'AND'}
                        onChange={(e) => updateCondition(idx, 'logic_operator', e.target.value)}
                        className="w-32 px-3 py-2 border border-indigo-300 rounded text-sm bg-indigo-50 font-bold"
                      >
                        <option value="AND">UND (AND)</option>
                        <option value="OR">ODER (OR)</option>
                      </select>
                    )}
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Actions */}
          <div>
            <label className="text-sm font-semibold text-gray-900 mb-2 block">Aktionen *</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {ACTION_TYPES.map(actionType => (
                <Button
                  key={actionType.value}
                  onClick={() => addAction(actionType.value)}
                  size="sm"
                  variant="outline"
                >
                  <actionType.icon className="w-4 h-4 mr-1" />
                  {actionType.label}
                </Button>
              ))}
            </div>
            <div className="space-y-2">
              {actions.map((action, idx) => {
                const actionType = ACTION_TYPES.find(a => a.value === action.action_type);
                const Icon = actionType?.icon || Zap;
                return (
                  <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 font-medium">
                        <Icon className="w-4 h-4" />
                        {actionType?.label}
                      </div>
                      <Button onClick={() => removeAction(idx)} size="sm" variant="outline" className="text-red-600">
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    {action.action_type === 'notify' && (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={action.parameters?.title || ''}
                          onChange={(e) => updateActionParameter(idx, 'title', e.target.value)}
                          placeholder="Titel"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        />
                        <input
                          type="text"
                          value={action.parameters?.message || ''}
                          onChange={(e) => updateActionParameter(idx, 'message', e.target.value)}
                          placeholder="Nachricht"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        />
                      </div>
                    )}
                    {action.action_type === 'tag' && (
                      <input
                        type="text"
                        value={action.parameters?.tags?.join(', ') || ''}
                        onChange={(e) => updateActionParameter(idx, 'tags', e.target.value.split(',').map(t => t.trim()))}
                        placeholder="Tags (kommagetrennt)"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    )}
                    {action.action_type === 'move_folder' && (
                      <input
                        type="text"
                        value={action.parameters?.folder || ''}
                        onChange={(e) => updateActionParameter(idx, 'folder', e.target.value)}
                        placeholder="Ordnername"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    )}
                    {action.action_type === 'create_task' && (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={action.parameters?.title || ''}
                          onChange={(e) => updateActionParameter(idx, 'title', e.target.value)}
                          placeholder="Aufgabentitel"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        />
                        <select
                          value={action.parameters?.priority || 'mittel'}
                          onChange={(e) => updateActionParameter(idx, 'priority', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        >
                          <option value="niedrig">Niedrig</option>
                          <option value="mittel">Mittel</option>
                          <option value="hoch">Hoch</option>
                        </select>
                      </div>
                    )}
                    {action.action_type === 'share' && (
                      <input
                        type="email"
                        value={action.parameters?.email || ''}
                        onChange={(e) => updateActionParameter(idx, 'email', e.target.value)}
                        placeholder="E-Mail-Adresse"
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      />
                    )}
                    {action.action_type === 'external_api' && (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={action.parameters?.url || ''}
                          onChange={(e) => updateActionParameter(idx, 'url', e.target.value)}
                          placeholder="API-URL (z.B. https://api.example.com/webhook)"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        />
                        <select
                          value={action.parameters?.method || 'POST'}
                          onChange={(e) => updateActionParameter(idx, 'method', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        >
                          <option value="POST">POST</option>
                          <option value="PUT">PUT</option>
                          <option value="PATCH">PATCH</option>
                        </select>
                        <input
                          type="text"
                          value={action.parameters?.headers?.Authorization || ''}
                          onChange={(e) => updateActionParameter(idx, 'headers', { 
                            ...(action.parameters?.headers || {}),
                            Authorization: e.target.value
                          })}
                          placeholder="Authorization Header (optional)"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        />
                      </div>
                    )}
                    {action.action_type === 'webhook' && (
                      <div className="space-y-2">
                        <input
                          type="url"
                          value={action.parameters?.webhook_url || ''}
                          onChange={(e) => updateActionParameter(idx, 'webhook_url', e.target.value)}
                          placeholder="Webhook-URL"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        />
                        <input
                          type="text"
                          value={action.parameters?.secret || ''}
                          onChange={(e) => updateActionParameter(idx, 'secret', e.target.value)}
                          placeholder="Secret für HMAC-Signatur (optional)"
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">Priorität</label>
            <input
              type="number"
              value={priority}
              onChange={(e) => setPriority(parseInt(e.target.value))}
              className="w-32 px-4 py-2 border border-gray-300 rounded-lg"
              min="1"
              max="100"
            />
            <p className="text-xs text-gray-500 mt-1">Höhere Werte = früher ausgeführt</p>
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4">
          <div className="flex gap-3">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Abbrechen
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 bg-indigo-600"
            >
              {saving ? 'Wird gespeichert...' : rule ? 'Aktualisieren' : 'Erstellen'}
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}