import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function WorkflowsWidget() {
  const [workflows, setWorkflows] = useState([]);
  const [automationRules, setAutomationRules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    try {
      const [workflowsList, rulesList] = await Promise.all([
        base44.entities.DocumentApprovalWorkflow.list(),
        base44.entities.DocumentAutomationRule.list()
      ]);
      
      setWorkflows(workflowsList?.filter(w => w.is_active) || []);
      setAutomationRules(rulesList?.filter(r => r.is_active) || []);
    } catch (error) {
      console.error('Error loading workflows:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Card><CardContent className="py-6 text-center text-gray-500 text-sm">Wird geladen...</CardContent></Card>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Aktive Workflows
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-2">Genehmigungsworkflows: {workflows.length}</h4>
            {workflows.length === 0 ? (
              <p className="text-xs text-gray-500">Keine Genehmigungsworkflows</p>
            ) : (
              <div className="space-y-2">
                {workflows.slice(0, 3).map(workflow => (
                  <div key={workflow.id} className="text-xs bg-blue-50 p-2 rounded">
                    <p className="font-medium">{workflow.name}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {workflow.document_types.map(type => (
                        <Badge key={type} variant="outline" className="text-xs py-0 h-5">
                          {type}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-gray-600 mt-1">{workflow.approvers.length} Genehmiger</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t">
            <h4 className="text-xs font-semibold text-gray-700 mb-2">Automatisierungsregeln: {automationRules.length}</h4>
            {automationRules.length === 0 ? (
              <p className="text-xs text-gray-500">Keine Automatisierungsregeln</p>
            ) : (
              <div className="space-y-2">
                {automationRules.slice(0, 3).map(rule => (
                  <div key={rule.id} className="text-xs bg-green-50 p-2 rounded">
                    <p className="font-medium">{rule.name}</p>
                    <p className="text-gray-600 mt-1">{rule.actions.length} Aktion(en)</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}