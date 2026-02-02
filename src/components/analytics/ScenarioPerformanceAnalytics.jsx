import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Target, Percent, Calendar } from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

export default function ScenarioPerformanceAnalytics({ scenarios, dateRange }) {
  const analytics = useMemo(() => {
    // Calculate key metrics
    const totalScenarios = scenarios.length;
    const avgNettoRendite = scenarios.reduce((sum, s) => sum + (s.results?.nettoRendite || 0), 0) / totalScenarios;
    const avgBruttoRendite = scenarios.reduce((sum, s) => sum + (s.results?.bruttoRendite_gesamt || 0), 0) / totalScenarios;
    const totalInvestment = scenarios.reduce((sum, s) => sum + (s.results?.gesamtinvestition || 0), 0);
    const avgCashflow = scenarios.reduce((sum, s) => sum + (s.results?.cashflow_jaehrlich || 0), 0) / totalScenarios;

    // Performance distribution
    const performanceBuckets = scenarios.reduce((acc, s) => {
      const rendite = s.results?.nettoRendite || 0;
      if (rendite < 0) acc['Negativ']++;
      else if (rendite < 3) acc['0-3%']++;
      else if (rendite < 5) acc['3-5%']++;
      else if (rendite < 7) acc['5-7%']++;
      else if (rendite < 10) acc['7-10%']++;
      else acc['10%+']++;
      return acc;
    }, { 'Negativ': 0, '0-3%': 0, '3-5%': 0, '5-7%': 0, '7-10%': 0, '10%+': 0 });

    const performanceDistribution = Object.entries(performanceBuckets).map(([name, value]) => ({
      name,
      value,
      percentage: ((value / totalScenarios) * 100).toFixed(1)
    }));

    // Trend over time
    const scenariosByMonth = scenarios.reduce((acc, s) => {
      const date = new Date(s.created_date_scenario);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!acc[key]) {
        acc[key] = { scenarios: [], month: key };
      }
      acc[key].scenarios.push(s);
      return acc;
    }, {});

    const trendData = Object.values(scenariosByMonth)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map(({ month, scenarios }) => ({
        month: new Date(month + '-01').toLocaleDateString('de-DE', { month: 'short', year: '2-digit' }),
        count: scenarios.length,
        avgRendite: (scenarios.reduce((sum, s) => sum + (s.results?.nettoRendite || 0), 0) / scenarios.length).toFixed(2),
        avgCashflow: scenarios.reduce((sum, s) => sum + (s.results?.cashflow_jaehrlich || 0), 0) / scenarios.length
      }));

    // Category breakdown
    const byFolder = scenarios.reduce((acc, s) => {
      const folder = s.folder || 'Ohne Ordner';
      if (!acc[folder]) acc[folder] = [];
      acc[folder].push(s);
      return acc;
    }, {});

    const categoryData = Object.entries(byFolder).map(([name, items]) => ({
      name,
      count: items.length,
      avgRendite: (items.reduce((sum, s) => sum + (s.results?.nettoRendite || 0), 0) / items.length).toFixed(2)
    })).sort((a, b) => b.count - a.count).slice(0, 5);

    // Best and worst performers
    const sorted = [...scenarios].sort((a, b) => 
      (b.results?.nettoRendite || 0) - (a.results?.nettoRendite || 0)
    );
    const topPerformers = sorted.slice(0, 5);
    const worstPerformers = sorted.slice(-5).reverse();

    return {
      totalScenarios,
      avgNettoRendite,
      avgBruttoRendite,
      totalInvestment,
      avgCashflow,
      performanceDistribution,
      trendData,
      categoryData,
      topPerformers,
      worstPerformers
    };
  }, [scenarios]);

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Szenarien gesamt</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{analytics.totalScenarios}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Ø Netto-Rendite</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-3xl font-bold text-indigo-600">
                {analytics.avgNettoRendite.toFixed(2)}%
              </div>
              {analytics.avgNettoRendite > 5 ? (
                <TrendingUp className="w-5 h-5 text-green-500" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-500" />
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Gesamtinvestition</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">
              {(analytics.totalInvestment / 1000000).toFixed(1)}M €
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Ø Cashflow/Jahr</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {analytics.avgCashflow.toLocaleString('de-DE', { maximumFractionDigits: 0 })} €
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Rendite-Verteilung</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.performanceDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.performanceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Trend over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Entwicklung über Zeit</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="count" stroke="#6366f1" name="Anzahl" />
                <Line yAxisId="right" type="monotone" dataKey="avgRendite" stroke="#10b981" name="Ø Rendite %" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Category Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Performance nach Ordner (Top 5)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="count" fill="#6366f1" name="Anzahl" />
              <Bar yAxisId="right" dataKey="avgRendite" fill="#10b981" name="Ø Rendite %" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top/Worst Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Top 5 Performer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.topPerformers.map((scenario, idx) => (
                <div key={scenario.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">{scenario.title}</div>
                    <div className="text-sm text-gray-600">{scenario.property_address}</div>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-green-600">#{idx + 1}</Badge>
                    <div className="text-lg font-bold text-green-600">
                      {scenario.results?.nettoRendite?.toFixed(2)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-red-600" />
              Schwächste 5 Performer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.worstPerformers.map((scenario, idx) => (
                <div key={scenario.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">{scenario.title}</div>
                    <div className="text-sm text-gray-600">{scenario.property_address}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-red-600">
                      {scenario.results?.nettoRendite?.toFixed(2)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}