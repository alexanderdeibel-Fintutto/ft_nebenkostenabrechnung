import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Zap, TrendingUp, Archive, Tag, Bell, Shield, 
  Rocket, Target, Star, Plus
} from 'lucide-react';
import { motion } from 'framer-motion';

const WORKFLOW_TEMPLATES = [
  {
    id: 'high_yield_auto_tag',
    name: 'Hohe Rendite automatisch taggen',
    description: 'Markiert Szenarien mit hoher Rendite automatisch mit dem Tag "Top-Investment"',
    icon: Star,
    color: 'amber',
    trigger_type: 'scenario_created',
    conditions: [
      { metric: 'nettoRendite', operator: 'greater_than', value: 6, logic_operator: 'AND' }
    ],
    actions: [
      { action_type: 'tag', parameters: { tags: ['Top-Investment', 'Hohe Rendite'] } },
      { action_type: 'notify', parameters: { title: 'Top-Investment gefunden!', message: 'Szenario mit hoher Rendite erstellt' } }
    ],
    category: 'Rendite-Optimierung',
    priority: 80
  },
  {
    id: 'negative_cashflow_alert',
    name: 'Negativer Cashflow Warnung',
    description: 'Benachrichtigt bei negativem Cashflow und verschiebt das Szenario in den "Kritisch" Ordner',
    icon: Shield,
    color: 'red',
    trigger_type: 'scenario_created',
    conditions: [
      { metric: 'cashflow_jaehrlich', operator: 'less_than', value: 0, logic_operator: 'AND' }
    ],
    actions: [
      { action_type: 'notify', parameters: { title: '⚠️ Negativer Cashflow', message: 'Achtung: Dieses Szenario generiert negativen Cashflow!' } },
      { action_type: 'move_folder', parameters: { folder: 'Kritisch' } },
      { action_type: 'tag', parameters: { tags: ['Kritisch', 'Negativer CF'] } }
    ],
    category: 'Risiko-Management',
    priority: 90
  },
  {
    id: 'excellent_investment',
    name: 'Exzellentes Investment',
    description: 'Kennzeichnet perfekte Investments (Rendite > 8% UND Cashflow > 5000€)',
    icon: Rocket,
    color: 'green',
    trigger_type: 'scenario_created',
    conditions: [
      { metric: 'nettoRendite', operator: 'greater_than', value: 8, logic_operator: 'AND' },
      { metric: 'cashflow_jaehrlich', operator: 'greater_than', value: 5000, logic_operator: 'AND' }
    ],
    actions: [
      { action_type: 'tag', parameters: { tags: ['Exzellent', 'Premium-Investment'] } },
      { action_type: 'notify', parameters: { title: '🚀 Exzellentes Investment!', message: 'Perfekte Kombination aus Rendite und Cashflow' } },
      { action_type: 'move_folder', parameters: { folder: 'Premium-Investments' } }
    ],
    category: 'Rendite-Optimierung',
    priority: 95
  },
  {
    id: 'low_performance_archive',
    name: 'Schwache Investments archivieren',
    description: 'Archiviert automatisch Szenarien mit niedriger Rendite',
    icon: Archive,
    color: 'gray',
    trigger_type: 'scenario_created',
    conditions: [
      { metric: 'nettoRendite', operator: 'less_than', value: 3, logic_operator: 'AND' }
    ],
    actions: [
      { action_type: 'archive', parameters: {} },
      { action_type: 'tag', parameters: { tags: ['Niedrige Rendite', 'Geprüft'] } }
    ],
    category: 'Automatisierung',
    priority: 50
  },
  {
    id: 'market_alert_munich',
    name: 'München Markt-Alert',
    description: 'Benachrichtigt bei Mietpreis-Änderungen > 3% in München',
    icon: Bell,
    color: 'blue',
    trigger_type: 'market_data_change',
    market_trigger_config: {
      region: 'Bayern',
      data_type: 'rent_prices',
      change_threshold: 3,
      change_direction: 'any'
    },
    conditions: [],
    actions: [
      { action_type: 'notify', parameters: { title: 'München Markt-Update', message: 'Mietpreise haben sich deutlich verändert' } }
    ],
    category: 'Markt-Monitoring',
    priority: 70
  },
  {
    id: 'balanced_portfolio',
    name: 'Ausgewogenes Portfolio',
    description: 'Markiert Szenarien mit gutem Rendite-Risiko-Verhältnis (Rendite 4-7%)',
    icon: Target,
    color: 'indigo',
    trigger_type: 'scenario_created',
    conditions: [
      { metric: 'nettoRendite', operator: 'between', value: 4, value_max: 7, logic_operator: 'AND' }
    ],
    actions: [
      { action_type: 'tag', parameters: { tags: ['Ausgewogen', 'Moderat'] } },
      { action_type: 'move_folder', parameters: { folder: 'Portfolio-Mix' } }
    ],
    category: 'Portfolio-Management',
    priority: 60
  }
];

const CATEGORIES = [
  { id: 'all', label: 'Alle', icon: Zap },
  { id: 'Rendite-Optimierung', label: 'Rendite', icon: TrendingUp },
  { id: 'Risiko-Management', label: 'Risiko', icon: Shield },
  { id: 'Portfolio-Management', label: 'Portfolio', icon: Target },
  { id: 'Markt-Monitoring', label: 'Markt', icon: Bell },
  { id: 'Automatisierung', label: 'Automation', icon: Zap }
];

export default function WorkflowTemplates({ onTemplateSelect, onClose }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [applying, setApplying] = useState(null);

  const filteredTemplates = selectedCategory === 'all' 
    ? WORKFLOW_TEMPLATES 
    : WORKFLOW_TEMPLATES.filter(t => t.category === selectedCategory);

  const handleApplyTemplate = async (template) => {
    setApplying(template.id);
    try {
      const ruleData = {
        name: template.name,
        description: template.description,
        trigger_type: template.trigger_type,
        conditions: template.conditions,
        actions: template.actions,
        priority: template.priority,
        market_trigger_config: template.market_trigger_config,
        is_active: true
      };

      await base44.entities.WorkflowRule.create(ruleData);
      alert(`✅ Workflow-Regel "${template.name}" wurde erstellt!`);
      onClose();
    } catch (error) {
      console.error('Error applying template:', error);
      alert('Fehler beim Erstellen der Regel: ' + error.message);
    } finally {
      setApplying(null);
    }
  };

  const getColorClasses = (color) => {
    const colors = {
      amber: 'bg-amber-100 text-amber-700 border-amber-200',
      red: 'bg-red-100 text-red-700 border-red-200',
      green: 'bg-green-100 text-green-700 border-green-200',
      gray: 'bg-gray-100 text-gray-700 border-gray-200',
      blue: 'bg-blue-100 text-blue-700 border-blue-200',
      indigo: 'bg-indigo-100 text-indigo-700 border-indigo-200'
    };
    return colors[color] || colors.indigo;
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
        className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Zap className="w-6 h-6 text-indigo-600" />
              Workflow-Templates
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Vorgefertigte Workflow-Regeln für häufige Szenarien
          </p>
        </div>

        {/* Category Filter */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                    selectedCategory === cat.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Templates Grid */}
        <div className="p-6 grid md:grid-cols-2 gap-4">
          {filteredTemplates.map((template, idx) => {
            const Icon = template.icon;
            return (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className={`border-2 hover:shadow-lg transition-all ${getColorClasses(template.color)}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getColorClasses(template.color)}`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                          <Badge variant="outline" className="mt-1 text-xs">
                            {template.category}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                    
                    <div className="space-y-3 mb-4">
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-1">Bedingungen</h5>
                        <div className="space-y-1">
                          {template.conditions.length > 0 ? (
                            template.conditions.map((cond, i) => (
                              <div key={i} className="text-xs bg-white/50 rounded px-2 py-1">
                                {cond.metric} {cond.operator} {cond.value}
                                {cond.value_max && ` - ${cond.value_max}`}
                              </div>
                            ))
                          ) : (
                            <div className="text-xs bg-purple-50 rounded px-2 py-1">
                              Marktdaten-Trigger: {template.market_trigger_config?.region}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-1">Aktionen</h5>
                        <div className="flex flex-wrap gap-1">
                          {template.actions.map((action, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {action.action_type}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <Button
                      onClick={() => handleApplyTemplate(template)}
                      disabled={applying === template.id}
                      className="w-full"
                      size="sm"
                    >
                      {applying === template.id ? (
                        'Wird angewendet...'
                      ) : (
                        <>
                          <Plus className="w-4 h-4 mr-2" />
                          Template verwenden
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}