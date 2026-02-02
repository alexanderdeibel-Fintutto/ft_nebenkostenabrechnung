import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';
import { Badge } from '@/components/ui/badge';

export default function AIModelBenchmark() {
  const [benchmarks, setBenchmarks] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBenchmarks();
  }, []);

  async function loadBenchmarks() {
    try {
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const logs = await base44.entities.AIUsageLog.filter({
        created_date: { $gte: thirtyDaysAgo.toISOString() },
        success: true
      });

      // Gruppiere nach Modell
      const byModel = {};
      logs?.forEach(log => {
        const model = log.model || 'unknown';
        if (!byModel[model]) {
          byModel[model] = {
            requests: 0,
            totalCost: 0,
            totalTokens: 0,
            totalTime: 0,
            avgResponseTime: 0,
            savings: 0
          };
        }
        byModel[model].requests++;
        byModel[model].totalCost += log.cost_eur || 0;
        byModel[model].totalTokens += (log.input_tokens || 0) + (log.output_tokens || 0);
        byModel[model].totalTime += log.response_time_ms || 0;
        byModel[model].savings += ((log.cost_without_cache_eur || 0) - (log.cost_eur || 0));
      });

      // Durchschnitte berechnen
      const results = Object.entries(byModel).map(([model, stats]) => ({
        model: model.replace('claude-', '').replace('-20250514', '').replace('-20241022', ''),
        requests: stats.requests,
        avgCost: stats.totalCost / stats.requests,
        avgTokens: Math.round(stats.totalTokens / stats.requests),
        avgTime: Math.round(stats.totalTime / stats.requests),
        totalCost: stats.totalCost,
        savings: stats.savings
      })).sort((a, b) => b.requests - a.requests);

      setBenchmarks(results);
    } catch (error) {
      console.error('Failed to load benchmarks:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center py-4">Lade Benchmarks...</div>;
  }

  if (!benchmarks || benchmarks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>⚡ Modell-Vergleich</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Noch keine Daten verfügbar</p>
        </CardContent>
      </Card>
    );
  }

  const getPerformanceBadge = (time) => {
    if (time < 2000) return <Badge className="bg-green-500">Schnell</Badge>;
    if (time < 5000) return <Badge className="bg-yellow-500">Mittel</Badge>;
    return <Badge className="bg-orange-500">Langsam</Badge>;
  };

  const getCostBadge = (cost) => {
    if (cost < 0.01) return <Badge className="bg-green-500">Günstig</Badge>;
    if (cost < 0.05) return <Badge className="bg-yellow-500">Mittel</Badge>;
    return <Badge className="bg-red-500">Teuer</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>⚡ Modell-Vergleich (30 Tage)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b">
              <tr>
                <th className="text-left py-2">Modell</th>
                <th className="text-right py-2">Anfragen</th>
                <th className="text-right py-2">Ø Kosten</th>
                <th className="text-right py-2">Gesamt</th>
                <th className="text-right py-2">Ø Zeit</th>
                <th className="text-right py-2">Performance</th>
                <th className="text-right py-2">Ersparnis</th>
              </tr>
            </thead>
            <tbody>
              {benchmarks.map((row, i) => (
                <tr key={i} className="border-b">
                  <td className="py-3 font-medium">{row.model}</td>
                  <td className="text-right">{row.requests}</td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      €{row.avgCost.toFixed(4)}
                      {getCostBadge(row.avgCost)}
                    </div>
                  </td>
                  <td className="text-right">€{row.totalCost.toFixed(2)}</td>
                  <td className="text-right">{row.avgTime}ms</td>
                  <td className="text-right">
                    {getPerformanceBadge(row.avgTime)}
                  </td>
                  <td className="text-right text-green-600">
                    €{row.savings.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm">
          <strong>💡 Empfehlung:</strong> Nutzen Sie Haiku für einfache Aufgaben, 
          Sonnet als Standard und Opus nur für komplexe Analysen.
        </div>
      </CardContent>
    </Card>
  );
}