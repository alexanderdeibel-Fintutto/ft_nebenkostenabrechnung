import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';
import { Sparkles, TrendingUp, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export default function AIUsageWidget() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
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
      const totalCost = logs?.reduce((sum, log) => sum + (log.cost_eur || 0), 0) || 0;
      const totalSavings = logs?.reduce((sum, log) => {
        const saved = (log.cost_without_cache_eur || 0) - (log.cost_eur || 0);
        return sum + saved;
      }, 0) || 0;
      const requestCount = logs?.length || 0;
      const budget = setting?.monthly_budget_eur || 50;
      const budgetPercent = Math.round((totalCost / budget) * 100);

      setStats({
        cost: totalCost.toFixed(2),
        savings: totalSavings.toFixed(2),
        requests: requestCount,
        budget,
        budgetPercent,
        savingsPercent: totalCost > 0 ? Math.round((totalSavings / (totalCost + totalSavings)) * 100) : 0,
      });
    } catch (error) {
      console.error('Failed to load AI stats:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            AI-Nutzung
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Lädt...</p>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          AI-Nutzung
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Kosten (Monat)</p>
            <p className="text-2xl font-bold">€{stats.cost}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Anfragen</p>
            <p className="text-2xl font-bold">{stats.requests}</p>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Budget</span>
            <span className="text-sm font-medium">{stats.budgetPercent}%</span>
          </div>
          <Progress 
            value={stats.budgetPercent} 
            className={stats.budgetPercent > 80 ? 'bg-red-100' : ''}
          />
          <p className="text-xs text-muted-foreground mt-1">
            €{stats.cost} / €{stats.budget}
          </p>
        </div>

        {stats.savings > 0 && (
          <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
            <Zap className="w-4 h-4 text-green-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-green-900">
                €{stats.savings} gespart
              </p>
              <p className="text-xs text-green-700">
                {stats.savingsPercent}% durch Caching
              </p>
            </div>
          </div>
        )}

        {stats.budgetPercent > 80 && (
          <Badge variant="destructive" className="w-full justify-center">
            Budget-Warnung
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}