import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { TrendingUp, DollarSign, Home, AlertCircle } from 'lucide-react';

export default function OperatingCostReportingOverview({ statements }) {
  const totalStatements = statements.length;
  const totalCosts = statements.reduce((sum, s) => sum + (s.total_costs || 0), 0);
  const avgCostPerStatement = totalStatements > 0 ? totalCosts / totalStatements : 0;
  const totalResults = statements.reduce((sum, s) => sum + (s.total_result || 0), 0);

  // Costs by year
  const costsByYear = {};
  statements.forEach(s => {
    const year = s.accounting_year;
    if (!costsByYear[year]) costsByYear[year] = 0;
    costsByYear[year] += s.total_costs || 0;
  });

  const yearData = Object.entries(costsByYear)
    .sort((a, b) => a[0] - b[0])
    .map(([year, cost]) => ({ year, cost }));

  // Status distribution
  const statusCount = {};
  statements.forEach(s => {
    const status = s.status || 'draft';
    statusCount[status] = (statusCount[status] || 0) + 1;
  });

  const statusData = Object.entries(statusCount).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    value: count
  }));

  const statusColors = {
    Draft: '#94a3b8',
    Calculated: '#60a5fa',
    Reviewed: '#fbbf24',
    Sent: '#34d399',
    Corrected: '#f87171'
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Gesamte Abrechnungen</p>
                <p className="text-2xl font-bold mt-2">{totalStatements}</p>
              </div>
              <Home className="w-8 h-8 text-purple-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Gesamtkosten</p>
                <p className="text-2xl font-bold mt-2">{(totalCosts / 1000).toFixed(1)}k €</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Ø pro Abrechnung</p>
                <p className="text-2xl font-bold mt-2">{(avgCostPerStatement / 1000).toFixed(1)}k €</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Gesamte Ergebnisse</p>
                <p className={`text-2xl font-bold mt-2 ${totalResults >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {totalResults >= 0 ? '+' : ''}{(totalResults / 1000).toFixed(1)}k €
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Kosten nach Jahr</CardTitle>
            <CardDescription>Entwicklung der Gesamtkosten</CardDescription>
          </CardHeader>
          <CardContent>
            {yearData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={yearData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip formatter={(value) => `${(value / 1000).toFixed(1)}k €`} />
                  <Bar dataKey="cost" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-center py-8">Keine Daten verfügbar</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status-Verteilung</CardTitle>
            <CardDescription>Abrechnungen nach Status</CardDescription>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={statusColors[entry.name] || '#8b5cf6'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-center py-8">Keine Daten verfügbar</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Zusammenfassung</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">Durchschnittliche Nachzahlung</span>
              <span className="font-semibold">
                {totalStatements > 0
                  ? (totalResults / totalStatements >= 0 ? '+' : '')
                  : ''}
                {((totalResults / totalStatements) / 1000).toFixed(1)}k €
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">Versendete Abrechnungen</span>
              <span className="font-semibold">{statusCount['sent'] || 0}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Noch zu versenden</span>
              <span className="font-semibold">{(statusCount['calculated'] || 0) + (statusCount['reviewed'] || 0)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}