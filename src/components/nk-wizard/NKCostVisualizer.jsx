import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function NKCostVisualizer({ costs, previousCosts, results }) {
  // Pie Chart Data
  const pieData = useMemo(() => {
    return (costs || []).map(c => ({ name: c.name, value: c.amount }));
  }, [costs]);

  // Comparison Data
  const comparisonData = useMemo(() => {
    const costMap = {};
    costs?.forEach(c => { costMap[c.name] = c.amount; });
    
    const categories = new Set();
    costs?.forEach(c => { categories.add(c.category); });
    previousCosts?.forEach(c => { categories.add(c.category); });

    return Array.from(categories).map(cat => ({
      name: cat,
      dieses_jahr: costs?.filter(c => c.category === cat).reduce((s, c) => s + c.amount, 0) || 0,
      vorjahr: previousCosts?.filter(c => c.category === cat).reduce((s, c) => s + c.amount, 0) || 0
    }));
  }, [costs, previousCosts]);

  // Anomaly Detection
  const anomalies = useMemo(() => {
    return (costs || []).map(c => {
      const prev = previousCosts?.find(p => p.name === c.name);
      if (!prev) return null;
      
      const change = ((c.amount - prev.total_amount) / prev.total_amount) * 100;
      if (Math.abs(change) > 20) {
        return { name: c.name, change: change.toFixed(1), current: c.amount };
      }
      return null;
    }).filter(Boolean);
  }, [costs, previousCosts]);

  // Tenant Distribution Heatmap
  const tenantDistribution = useMemo(() => {
    if (!results) return [];
    return results.map(r => ({
      unit: r.unit_id,
      totalCosts: r.total_costs,
      percentage: ((r.total_costs / (results.reduce((s, x) => s + x.total_costs, 0))) * 100).toFixed(1)
    }));
  }, [results]);

  const COLORS = ['#8b5cf6', '#ec4899', '#06b6d4', '#eab308', '#10b981', '#f97316'];

  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="overview">Übersicht</TabsTrigger>
        <TabsTrigger value="comparison">Vergleich</TabsTrigger>
        <TabsTrigger value="anomalies">Anomalien</TabsTrigger>
        <TabsTrigger value="distribution">Verteilung</TabsTrigger>
      </TabsList>

      {/* Overview */}
      <TabsContent value="overview">
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium mb-3">Kostenverteilung</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div>
                <h3 className="text-sm font-medium mb-3">Kosten-Ranking</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {[...pieData]
                    .sort((a, b) => b.value - a.value)
                    .map((item, idx) => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded"
                            style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                          />
                          <span>{item.name}</span>
                        </div>
                        <span className="font-semibold">{item.value.toFixed(2)} €</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Comparison */}
      <TabsContent value="comparison">
        <Card>
          <CardContent className="pt-6">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="vorjahr" fill="#94a3b8" name="Vorjahr" />
                <Bar dataKey="dieses_jahr" fill="#8b5cf6" name="Dieses Jahr" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Anomalies */}
      <TabsContent value="anomalies">
        <Card>
          <CardContent className="pt-6">
            {anomalies.length === 0 ? (
              <div className="text-center py-6 text-gray-500">Keine signifikanten Abweichungen erkannt ✓</div>
            ) : (
              <div className="space-y-2">
                {anomalies.map(a => (
                  <div
                    key={a.name}
                    className={`p-3 rounded border-l-4 ${
                      a.change > 0
                        ? 'border-red-500 bg-red-50'
                        : 'border-green-500 bg-green-50'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-sm">{a.name}</span>
                      <span className={`font-bold ${a.change > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {a.change > 0 ? '+' : ''}{a.change}%
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 mt-1">Jetzt: {a.current.toFixed(2)} €</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Distribution */}
      <TabsContent value="distribution">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              {tenantDistribution.map(td => (
                <div key={td.unit} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-20">{td.unit}</span>
                  <div className="flex-1 h-6 bg-gray-200 rounded overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                      style={{ width: `${td.percentage}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold w-20 text-right">{td.percentage}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}