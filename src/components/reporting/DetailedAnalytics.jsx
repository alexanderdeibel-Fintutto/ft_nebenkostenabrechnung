import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, PieChart as PieChartIcon, Calendar } from 'lucide-react';
import PricingCheckout from '@/components/nk-wizard/PricingCheckout';

export default function DetailedAnalytics({ statements = [] }) {
  const analytics = useMemo(() => {
    if (!statements.length) return null;

    // Sortiere nach Jahr
    const byYear = {};
    statements.forEach(stmt => {
      const year = new Date(stmt.period_start).getFullYear();
      if (!byYear[year]) byYear[year] = [];
      byYear[year].push(stmt);
    });

    // Trends berechnen
    const yearTrends = Object.entries(byYear)
      .sort(([a], [b]) => a - b)
      .map(([year, stmts]) => {
        const totalCosts = stmts.reduce((sum, s) => sum + (s.total_costs || 0), 0);
        const avgCostsPerUnit = totalCosts / stmts.length;
        return {
          year: parseInt(year),
          totalCosts,
          avgCostsPerUnit,
          count: stmts.length
        };
      });

    // Kosten nach Kategorie (aggregiert)
    const costsByCategory = {};
    statements.forEach(stmt => {
      // Placeholder - würde echte Kategorien brauchen
      costsByCategory['Nebenkosten'] = (costsByCategory['Nebenkosten'] || 0) + (stmt.total_costs || 0);
    });

    return { yearTrends, costsByCategory, byYear };
  }, [statements]);

  if (!analytics) {
    return (
      <Card className="border-gray-200">
        <CardContent className="p-6 text-center text-gray-500">
          Keine Daten für Analytics verfügbar
        </CardContent>
      </Card>
    );
  }

  const COLORS = ['#a855f7', '#f97316', '#3b82f6', '#10b981', '#f59e0b'];

  return (
    <PricingCheckout feature="detailed_analytics">
      <div className="space-y-6">
        <div>
          <h3 className="text-xl font-bold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            Erweiterte Analytics
          </h3>
          <p className="text-sm text-gray-600 mt-1">Zeitvergleiche und Trends Ihrer Abrechnungen</p>
        </div>

        <Tabs defaultValue="trends" className="w-full">
          <TabsList>
            <TabsTrigger value="trends">📈 Trends</TabsTrigger>
            <TabsTrigger value="comparison">📊 Vergleich</TabsTrigger>
            <TabsTrigger value="breakdown">🍰 Aufschlüsselung</TabsTrigger>
          </TabsList>

          {/* Trends Tab */}
          <TabsContent value="trends">
            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold mb-4">Jährliche Kosten-Entwicklung</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics.yearTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value) => `€${value.toFixed(2)}`}
                      labelFormatter={(label) => `Jahr ${label}`}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="totalCosts" 
                      stroke="#a855f7" 
                      name="Gesamtkosten"
                      strokeWidth={2}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="avgCostsPerUnit" 
                      stroke="#f97316" 
                      name="Ø pro Abrechnung"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>

                {/* Trend Analysis */}
                <div className="mt-6 grid grid-cols-2 gap-4">
                  {analytics.yearTrends.map((trend, idx) => {
                    const prev = analytics.yearTrends[idx - 1];
                    const change = prev ? ((trend.totalCosts - prev.totalCosts) / prev.totalCosts * 100) : 0;
                    return (
                      <div key={trend.year} className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-600">{trend.year}</div>
                        <div className="text-lg font-bold">€{trend.totalCosts.toFixed(0)}</div>
                        {prev && (
                          <div className={`text-xs ${change > 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {change > 0 ? '+' : ''}{change.toFixed(1)}% YoY
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Comparison Tab */}
          <TabsContent value="comparison">
            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold mb-4">Jahres-Vergleich</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.yearTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" />
                    <YAxis />
                    <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
                    <Legend />
                    <Bar dataKey="totalCosts" fill="#a855f7" name="Gesamtkosten" />
                    <Bar dataKey="avgCostsPerUnit" fill="#f97316" name="Ø pro Abrechnung" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Breakdown Tab */}
          <TabsContent value="breakdown">
            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold mb-4">Kosten-Aufschlüsselung (gesamt)</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={Object.entries(analytics.costsByCategory).map(([name, value]) => ({
                        name,
                        value
                      }))}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: €${value.toFixed(0)}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {Object.keys(analytics.costsByCategory).map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PricingCheckout>
  );
}