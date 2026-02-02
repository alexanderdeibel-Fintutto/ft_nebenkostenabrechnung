import React, { useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ComposedChart
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';

export default function CashflowChart({ scenario, years = 10 }) {
  const data = useMemo(() => {
    if (!scenario?.inputs || !scenario?.results) return [];

    const chartData = [];
    const kaufpreis = scenario.inputs.kaufpreis || 0;
    const kaltmiete = scenario.inputs.kaltmiete || 0;
    const eigenkapital = scenario.inputs.eigenkapital || 0;
    const darlehen = kaufpreis - eigenkapital;
    const zinssatz = scenario.inputs.zinssatz || 3;
    const tilgungssatz = scenario.inputs.tilgungssatz || 2;
    const hausgeld = scenario.inputs.hausgeld || 0;
    const instandhaltung = (scenario.inputs.instandhaltung || 0) / 100;

    let remainingDebt = darlehen;
    let propertyValue = kaufpreis;
    const propertyAppreciation = 0.02; // 2% jährlich

    for (let year = 0; year <= years; year++) {
      const annualRent = kaltmiete * 12;
      const annualCosts = (hausgeld * 12) + (annualRent * instandhaltung);
      const interestPayment = remainingDebt * (zinssatz / 100);
      const principalPayment = remainingDebt * (tilgungssatz / 100);
      const totalDebtPayment = interestPayment + principalPayment;

      const cashflow = annualRent - annualCosts - totalDebtPayment;
      const cumulativeCashflow = (chartData[year - 1]?.cumulativeCashflow || 0) + cashflow;

      remainingDebt = Math.max(0, remainingDebt - principalPayment);
      propertyValue = propertyValue * (1 + propertyAppreciation);

      const equity = propertyValue - remainingDebt;

      chartData.push({
        year,
        cashflow: Math.round(cashflow),
        debt: Math.round(remainingDebt),
        equity: Math.round(equity),
        propertyValue: Math.round(propertyValue),
        cumulativeCashflow: Math.round(cumulativeCashflow),
        rent: Math.round(annualRent),
        costs: Math.round(annualCosts)
      });
    }

    return chartData;
  }, [scenario, years]);

  if (data.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-gray-500 text-center">Keine Daten für Cashflow-Prognose</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cumulative Cashflow */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Kumulativer Cashflow
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" label={{ value: 'Jahr', position: 'insideBottomRight', offset: -5 }} />
              <YAxis 
                label={{ value: '€', angle: -90, position: 'insideLeft' }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value) => new Intl.NumberFormat('de-DE', {
                  style: 'currency',
                  currency: 'EUR',
                  maximumFractionDigits: 0
                }).format(value)}
                labelFormatter={(label) => `Jahr ${label}`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="cumulativeCashflow"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
                name="Kumulativer Cashflow"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Annual Cashflow vs Costs */}
      <Card>
        <CardHeader>
          <CardTitle>Jährliche Einnahmen & Ausgaben</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" label={{ value: 'Jahr', position: 'insideBottomRight', offset: -5 }} />
              <YAxis 
                label={{ value: '€', angle: -90, position: 'insideLeft' }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value) => new Intl.NumberFormat('de-DE', {
                  style: 'currency',
                  currency: 'EUR',
                  maximumFractionDigits: 0
                }).format(value)}
                labelFormatter={(label) => `Jahr ${label}`}
              />
              <Legend />
              <Bar dataKey="rent" fill="#3b82f6" name="Mieteinnahmen" />
              <Bar dataKey="costs" fill="#ef4444" name="Laufende Kosten" />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Equity Growth */}
      <Card>
        <CardHeader>
          <CardTitle>Eigenkapitalentwicklung</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" label={{ value: 'Jahr', position: 'insideBottomRight', offset: -5 }} />
              <YAxis 
                label={{ value: '€', angle: -90, position: 'insideLeft' }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value) => new Intl.NumberFormat('de-DE', {
                  style: 'currency',
                  currency: 'EUR',
                  maximumFractionDigits: 0
                }).format(value)}
                labelFormatter={(label) => `Jahr ${label}`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="equity"
                stroke="#8b5cf6"
                strokeWidth={2}
                name="Eigenkapital"
              />
              <Line
                type="monotone"
                dataKey="propertyValue"
                stroke="#06b6d4"
                strokeWidth={2}
                name="Immobilienwert"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Prognose-Übersicht (Jahr {years})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {data[years] && (
              <>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Kumulativer Cashflow</p>
                  <p className="text-xl font-bold text-green-600">
                    {new Intl.NumberFormat('de-DE', {
                      style: 'currency',
                      currency: 'EUR',
                      maximumFractionDigits: 0
                    }).format(data[years].cumulativeCashflow)}
                  </p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Eigenkapital</p>
                  <p className="text-xl font-bold text-purple-600">
                    {new Intl.NumberFormat('de-DE', {
                      style: 'currency',
                      currency: 'EUR',
                      maximumFractionDigits: 0
                    }).format(data[years].equity)}
                  </p>
                </div>
                <div className="bg-cyan-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Immobilienwert</p>
                  <p className="text-xl font-bold text-cyan-600">
                    {new Intl.NumberFormat('de-DE', {
                      style: 'currency',
                      currency: 'EUR',
                      maximumFractionDigits: 0
                    }).format(data[years].propertyValue)}
                  </p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Verbleibende Schuld</p>
                  <p className="text-xl font-bold text-blue-600">
                    {new Intl.NumberFormat('de-DE', {
                      style: 'currency',
                      currency: 'EUR',
                      maximumFractionDigits: 0
                    }).format(data[years].debt)}
                  </p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}