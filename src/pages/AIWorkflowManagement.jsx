import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, ChevronLeft } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import AIWorkflowRuleBuilder from '../components/ai/AIWorkflowRuleBuilder';
import AIWorkflowRuleList from '../components/ai/AIWorkflowRuleList';

export default function AIWorkflowManagement() {
  const [view, setView] = useState('list'); // 'list' or 'create'
  const [editingRule, setEditingRule] = useState(null);

  const handleSaveRule = async (rule) => {
    try {
      if (editingRule) {
        // Update
        await base44.entities.AIWorkflowRule.update(editingRule.id, rule);
        toast.success('Regel aktualisiert');
      } else {
        // Create
        await base44.entities.AIWorkflowRule.create(rule);
        toast.success('Regel erstellt');
      }
      setView('list');
      setEditingRule(null);
    } catch (err) {
      console.error(err);
      toast.error('Fehler beim Speichern');
    }
  };

  const handleEdit = (rule) => {
    setEditingRule(rule);
    setView('create');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            {view === 'create' && (
              <Button
                variant="ghost"
                onClick={() => {
                  setView('list');
                  setEditingRule(null);
                }}
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Zurück
              </Button>
            )}
          </div>
          <h1 className="text-3xl font-bold">KI-Workflow-Verwaltung</h1>
          <p className="text-gray-600 mt-2">
            Definiere automatisierte Workflows basierend auf KI-Analysen
          </p>
        </div>

        {view === 'list' ? (
          <div className="space-y-6">
            {/* Übersicht */}
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">📊 Workflows</div>
                  <p className="text-sm text-gray-600">Verwalte KI-Regeln</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">⚡ Automatisiert</div>
                  <p className="text-sm text-gray-600">Ohne manuelle Eingriffe</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">🎯 Skalierbar</div>
                  <p className="text-sm text-gray-600">Für jedes Szenario</p>
                </CardContent>
              </Card>
            </div>

            {/* Regelliste mit Create Button */}
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Deine Workflow-Regeln</h2>
              <Button onClick={() => setView('create')}>
                <Plus className="w-4 h-4 mr-2" />
                Neue Regel
              </Button>
            </div>

            <AIWorkflowRuleList onEdit={handleEdit} />
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>
                {editingRule ? 'Regel bearbeiten' : 'Neue Workflow-Regel'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AIWorkflowRuleBuilder
                initialRule={editingRule}
                onSave={handleSaveRule}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}