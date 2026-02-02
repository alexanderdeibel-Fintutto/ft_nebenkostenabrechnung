import React, { useState, useEffect } from 'react';
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { base44 } from '@/api/base44Client';

export function AIBudgetOverview({ onRefresh }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [onRefresh]);

  async function loadStats() {
    try {
      // Aktuellen Monat berechnen
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      // Usage-Logs laden
      const logs = await base44.entities.AIUsageLog.filter({
        created_date: { $gte: startOfMonth.toISOString() }
      });
      
      // Settings laden
      const settingsList = await base44.entities.AISettings.list();
      const settings = settingsList?.[0] || { monthly_budget_eur: 50 };

      // Aggregieren
      const totalRequests = logs.length;
      const totalTokens = logs.reduce((sum, l) => sum + (l.input_tokens || 0) + (l.output_tokens || 0), 0);
      const totalCost = logs.reduce((sum, l) => sum + (l.cost_eur || 0), 0);
      const totalWithoutCache = logs.reduce((sum, l) => sum + (l.cost_without_cache_eur || 0), 0);
      const savings = totalWithoutCache - totalCost;
      const savingsPercent = totalWithoutCache > 0 ? Math.round((savings / totalWithoutCache) * 100) : 0;
      
      setStats({
        requests: totalRequests,
        tokens: totalTokens,
        cost: Math.round(totalCost * 100) / 100,
        budget: settings.monthly_budget_eur,
        percent: Math.round((totalCost / settings.monthly_budget_eur) * 100),
        savings: Math.round(savings * 100) / 100,
        savingsPercent,
      });
    } catch (e) {
      console.error("Failed to load AI stats:", e);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="text-center py-4">Lade Statistiken...</div>;
  if (!stats) return <div className="text-center py-4">Keine Daten verfügbar</div>;

  const progressColor = stats.percent < 70 ? "bg-green-500" : stats.percent < 90 ? "bg-yellow-500" : "bg-red-500";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          📊 Übersicht diesen Monat
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <div className="text-2xl font-bold">{stats.requests.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Anfragen</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{stats.tokens.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Tokens</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">€{stats.cost.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">Kosten</div>
          </div>
        </div>
        
        <div className="mb-2">
          <div className="flex justify-between text-sm mb-1">
            <span>{stats.percent}% vom Budget</span>
            <span>€{stats.cost.toFixed(2)} / €{stats.budget.toFixed(2)}</span>
          </div>
          <Progress value={Math.min(stats.percent, 100)} className={progressColor} />
        </div>
        
        {stats.savings > 0 && (
          <div className="text-sm text-green-600 mt-2">
            ✨ Ersparnis durch Caching: €{stats.savings.toFixed(2)} ({stats.savingsPercent}%)
          </div>
        )}
      </CardContent>
    </Card>
  );
}