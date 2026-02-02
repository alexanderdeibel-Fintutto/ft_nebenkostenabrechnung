import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AIBudgetWarningBanner() {
  const [warning, setWarning] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    checkBudget();
  }, []);

  async function checkBudget() {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const [logs, settings] = await Promise.all([
        base44.entities.AIUsageLog.filter({
          created_date: { $gte: startOfMonth.toISOString() }
        }),
        base44.entities.AISettings.list()
      ]);

      const setting = settings?.[0];
      if (!setting) return;

      const totalCost = logs?.reduce((sum, log) => sum + (log.cost_eur || 0), 0) || 0;
      const budget = setting.monthly_budget_eur || 50;
      const percent = Math.round((totalCost / budget) * 100);
      const threshold = setting.budget_warning_threshold || 80;

      if (percent >= threshold) {
        setWarning({
          percent,
          cost: totalCost.toFixed(2),
          budget,
          remaining: (budget - totalCost).toFixed(2),
          exceeded: percent >= 100
        });
      }
    } catch (error) {
      console.error('Failed to check budget:', error);
    }
  }

  if (!warning || dismissed) return null;

  return (
    <Alert 
      variant={warning.exceeded ? "destructive" : "default"}
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 max-w-2xl shadow-lg"
    >
      <AlertTriangle className="h-4 w-4" />
      <AlertDescription className="flex items-center justify-between">
        <div>
          <strong>AI-Budget-Warnung:</strong> {warning.percent}% des Monatsbudgets verwendet 
          (€{warning.cost} von €{warning.budget})
          {warning.exceeded && (
            <span className="block text-sm mt-1">
              AI-Features sind deaktiviert. Bitte Budget erhöhen.
            </span>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDismissed(true)}
          className="ml-4"
        >
          <X className="h-4 w-4" />
        </Button>
      </AlertDescription>
    </Alert>
  );
}