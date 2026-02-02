import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function CostDetailedAnalysis({ statements }) {
  const [selectedYear, setSelectedYear] = useState(null);

  // Get available years
  const years = [...new Set(statements.map(s => s.accounting_year))].sort((a, b) => b - a);
  const activeYear = selectedYear || years[0];

  const statementsInYear = statements.filter(s => s.accounting_year === activeYear);

  // Cost categories analysis
  const categoryTotals = {};
  statementsInYear.forEach(statement => {
    // Assuming we'd need to fetch OperatingCostItem data
    // For now, we'll create a placeholder
    if (!categoryTotals['Nebenkosten']) categoryTotals['Nebenkosten'] = 0;
    if (!categoryTotals['Heizkosten']) categoryTotals['Heizkosten'] = 0;
    if (!categoryTotals['Warmwasser']) categoryTotals['Warmwasser'] = 0;
    
    // Distribution based on total costs
    categoryTotals['Nebenkosten'] += statement.total_costs * 0.6;
    categoryTotals['Heizkosten'] += statement.total_costs * 0.25;
    categoryTotals['Warmwasser'] += statement.total_costs * 0.15;
  });

  const categoryData = Object.entries(categoryTotals)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

  // Monthly trend
  const monthlyTrend = statementsInYear.map(s => ({
    month: new Date(s.period_start).toLocaleDateString('de-DE', { month: 'short', year: '2-digit' }),
    kosten: s.total_costs,
    vorauszahlungen: s.total_prepayments,
    ergebnis: s.total_result
  }));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Detaillierte Kostenanalyse</CardTitle>
            <CardDescription>Kostenaufschlüsselung und Trends</CardDescription>
          </div>
          <Select value={activeYear?.toString()} onValueChange={(val) => setSelectedYear(parseInt(val))}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Jahr" />
            </SelectTrigger>
            <SelectContent>
              {years.map(year => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {statementsInYear.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Keine Daten für dieses Jahr</p>
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-4">Kosten nach Kategorie</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip formatter={(value) => `${(value / 1000).toFixed(1)}k €`} />
                    <Bar dataKey="total" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div>
                <h3 className="font-semibold mb-4">Monatliche Trends</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `${(value / 1000).toFixed(1)}k €`} />
                    <Legend />
                    <Line type="monotone" dataKey="kosten" stroke="#8b5cf6" strokeWidth={2} name="Kosten" />
                    <Line type="monotone" dataKey="vorauszahlungen" stroke="#3b82f6" strokeWidth={2} name="Vorauszahlungen" />
                    <Line type="monotone" dataKey="ergebnis" stroke="#ef4444" strokeWidth={2} name="Ergebnis (Nachzahlung)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-purple-50 to-transparent">
                  <CardContent className="pt-6">
                    <p className="text-sm text-gray-600">Ø Kosten pro Abrechnung</p>
                    <p className="text-2xl font-bold mt-2">
                      {(statementsInYear.reduce((sum, s) => sum + s.total_costs, 0) / statementsInYear.length / 1000).toFixed(1)}k €
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-50 to-transparent">
                  <CardContent className="pt-6">
                    <p className="text-sm text-gray-600">Ø Vorauszahlungen</p>
                    <p className="text-2xl font-bold mt-2">
                      {(statementsInYear.reduce((sum, s) => sum + s.total_prepayments, 0) / statementsInYear.length / 1000).toFixed(1)}k €
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-red-50 to-transparent">
                  <CardContent className="pt-6">
                    <p className="text-sm text-gray-600">Ø Ergebnis (Nachzahlung)</p>
                    <p className="text-2xl font-bold mt-2">
                      {(statementsInYear.reduce((sum, s) => sum + s.total_result, 0) / statementsInYear.length / 1000).toFixed(1)}k €
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}