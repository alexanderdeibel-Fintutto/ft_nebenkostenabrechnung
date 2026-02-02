import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Eye, EyeOff, BarChart3 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function AIWorkflowRuleList({ onEdit }) {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      const data = await base44.entities.AIWorkflowRule.list();
      setRules(data || []);
    } catch (err) {
      console.error(err);
      toast.error('Regeln konnten nicht geladen werden');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (rule) => {
    try {
      await base44.entities.AIWorkflowRule.update(rule.id, {
        is_active: !rule.is_active
      });
      setRules(rules.map(r => r.id === rule.id ? { ...r, is_active: !r.is_active } : r));
      toast.success(rule.is_active ? 'Regel deaktiviert' : 'Regel aktiviert');
    } catch (err) {
      toast.error('Fehler beim Aktualisieren');
    }
  };

  const handleDelete = async (ruleId) => {
    if (!confirm('Regel wirklich löschen?')) return;
    
    try {
      await base44.entities.AIWorkflowRule.delete(ruleId);
      setRules(rules.filter(r => r.id !== ruleId));
      toast.success('Regel gelöscht');
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Lade Regeln...</div>;
  }

  if (!rules.length) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-gray-500">
          Keine Workflow-Regeln vorhanden. Erstelle die erste Regel!
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {rules.map((rule) => (
        <Card key={rule.id}>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold">{rule.name}</h3>
                  <Badge variant={rule.is_active ? 'default' : 'secondary'}>
                    {rule.is_active ? 'Aktiv' : 'Inaktiv'}
                  </Badge>
                </div>
                
                {rule.description && (
                  <p className="text-sm text-gray-600 mb-3">{rule.description}</p>
                )}

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="font-medium">Trigger:</span>
                    <div className="text-gray-600 capitalize">
                      {rule.trigger_type.replace(/_/g, ' ')}
                    </div>
                  </div>
                  <div>
                    <span className="font-medium">Aktionen:</span>
                    <div className="text-gray-600">{rule.actions?.length || 0} definiert</div>
                  </div>
                </div>

                {rule.trigger_count > 0 && (
                  <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                    <BarChart3 className="w-4 h-4 inline mr-1" />
                    {rule.trigger_count}x ausgelöst
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleToggle(rule)}
                  title={rule.is_active ? 'Deaktivieren' : 'Aktivieren'}
                >
                  {rule.is_active ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onEdit(rule)}
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDelete(rule.id)}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}