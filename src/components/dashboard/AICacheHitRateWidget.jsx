import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';
import { Zap } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function AICacheHitRateWidget() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const now = new Date();
      const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const logs = await base44.entities.AIUsageLog.filter({
        created_date: { $gte: last24h.toISOString() }
      });

      let totalRequests = 0;
      let cacheHits = 0;
      let totalSavings = 0;

      logs?.forEach(log => {
        totalRequests++;
        if (log.cache_read_tokens > 0) {
          cacheHits++;
        }
        totalSavings += ((log.cost_without_cache_eur || 0) - (log.cost_eur || 0));
      });

      const hitRate = totalRequests > 0 ? (cacheHits / totalRequests) * 100 : 0;

      setStats({
        hitRate: Math.round(hitRate),
        cacheHits,
        totalRequests,
        savings: totalSavings
      });
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Card><CardContent className="p-6">Lädt...</CardContent></Card>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-500" />
          Cache Hit-Rate (24h)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-center">
            <div className="text-4xl font-bold text-purple-600">{stats?.hitRate}%</div>
            <div className="text-sm text-gray-500 mt-1">Cache-Treffer</div>
          </div>

          <Progress value={stats?.hitRate} className="h-3" />

          <div className="grid grid-cols-3 gap-4 text-center text-sm">
            <div>
              <div className="font-semibold">{stats?.cacheHits}</div>
              <div className="text-gray-500">Hits</div>
            </div>
            <div>
              <div className="font-semibold">{stats?.totalRequests}</div>
              <div className="text-gray-500">Total</div>
            </div>
            <div>
              <div className="font-semibold text-green-600">€{stats?.savings.toFixed(2)}</div>
              <div className="text-gray-500">Gespart</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}