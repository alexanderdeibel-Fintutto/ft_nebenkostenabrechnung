import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#8b5cf6', '#f59e0b', '#10b981', '#3b82f6', '#ef4444'];

export default function AIFeatureAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    try {
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const logs = await base44.entities.AIUsageLog.filter({
        created_date: { $gte: thirtyDaysAgo.toISOString() }
      });

      // Gruppiere nach Feature
      const byFeature = {};
      logs?.forEach(log => {
        const feature = log.feature || 'unknown';
        if (!byFeature[feature]) {
          byFeature[feature] = {
            name: feature,
            requests: 0,
            cost: 0,
            tokens: 0
          };
        }
        byFeature[feature].requests++;
        byFeature[feature].cost += log.cost_eur || 0;
        byFeature[feature].tokens += (log.input_tokens || 0) + (log.output_tokens || 0);
      });

      const featureData = Object.values(byFeature).map(f => ({
        name: f.name.charAt(0).toUpperCase() + f.name.slice(1),
        Anfragen: f.requests,
        'Kosten (€)': Math.round(f.cost * 100) / 100,
        Tokens: Math.round(f.tokens / 1000)
      }));

      setData(featureData);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center py-4">Lade Analytics...</div>;
  }

  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>📊 Feature-Nutzung</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Noch keine Daten verfügbar</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>📊 Feature-Nutzung (30 Tage)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bar Chart */}
          <div>
            <h3 className="text-sm font-medium mb-4">Anfragen pro Feature</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="Anfragen" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div>
            <h3 className="text-sm font-medium mb-4">Kosten-Verteilung</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={data}
                  dataKey="Kosten (€)"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tabelle */}
        <div className="mt-6">
          <h3 className="text-sm font-medium mb-3">Detaillierte Statistiken</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b">
                <tr>
                  <th className="text-left py-2">Feature</th>
                  <th className="text-right py-2">Anfragen</th>
                  <th className="text-right py-2">Kosten</th>
                  <th className="text-right py-2">Tokens (K)</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row, i) => (
                  <tr key={i} className="border-b">
                    <td className="py-2">{row.name}</td>
                    <td className="text-right">{row.Anfragen}</td>
                    <td className="text-right">€{row['Kosten (€)'].toFixed(2)}</td>
                    <td className="text-right">{row.Tokens}K</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}