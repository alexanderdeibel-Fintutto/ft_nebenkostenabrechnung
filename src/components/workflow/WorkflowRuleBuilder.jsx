import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Check } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function WorkflowRuleBuilder({ onRuleCreated }) {
  const [rule, setRule] = useState({
    name: '',
    description: '',
    trigger_type: 'scenario_created',
    conditions: [{ metric: 'bruttoRendite', operator: 'greater_than', value: 5 }],
    actions: [{ action_type: 'tag', parameters: { tag: 'high-yield' } }],
    is_active: true,
    priority: 50
  });
  const [saving, setSaving] = useState(false);

  const handleSaveRule = async () => {
    if (!rule.name.trim()) {
      toast.error('Regelname erforderlich');
      return;
    }

    try {
      setSaving(true);
      const response = await base44.asServiceRole.entities.WorkflowRule.create(rule);
      toast.success('✅ Workflow-Regel erstellt');
      if (onRuleCreated) onRuleCreated(response);
      
      // Reset form
      setRule({
        name: '',
        description: '',
        trigger_type: 'scenario_created',
        conditions: [{ metric: 'bruttoRendite', operator: 'greater_than', value: 5 }],
        actions: [{ action_type: 'tag', parameters: { tag: 'high-yield' } }],
        is_active: true,
        priority: 50
      });
    } catch (err) {
      console.error('Rule save error:', err);
      toast.error('Fehler beim Speichern');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Card className="glass">
        <CardContent className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Regelname
            </label>
            <input
              type="text"
              value={rule.name}
              onChange={(e) => setRule({ ...rule, name: e.target.value })}
              placeholder="z.B. 'Hohe Rendite taggen'"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Trigger-Typ
            </label>
            <select
              value={rule.trigger_type}
              onChange={(e) => setRule({ ...rule, trigger_type: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
            >
              <option value="scenario_created">Szenario erstellt</option>
              <option value="scenario_updated">Szenario aktualisiert</option>
              <option value="metric_threshold">Metrik-Schwellenwert</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Aktion bei Erfüllung
            </label>
            <select
              value={rule.actions[0]?.action_type || 'tag'}
              onChange={(e) =>
                setRule({
                  ...rule,
                  actions: [{ ...rule.actions[0], action_type: e.target.value }]
                })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
            >
              <option value="tag">Taggen</option>
              <option value="archive">Archivieren</option>
              <option value="notify">Benachrichtigung</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pt-4">
            <input
              type="checkbox"
              checked={rule.is_active}
              onChange={(e) => setRule({ ...rule, is_active: e.target.checked })}
              className="w-4 h-4 rounded cursor-pointer"
            />
            <label className="text-sm font-medium text-gray-900">Regel aktiv</label>
          </div>

          <Button
            onClick={handleSaveRule}
            disabled={saving}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            {saving ? 'Speichert...' : 'Regel speichern'}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}