import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, DollarSign, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const INVESTMENTS = [
  {
    name: 'Mietrendite (Deine Immobilie)',
    icon: '🏠',
    yield: 0, // wird berechnet
    risk: 'Mittel-Hoch',
    riskLevel: 7,
    liquidity: 'Sehr niedrig',
    description: 'Langfristiges Vermögensaufbau durch Mieten + Wertsteigerung'
  },
  {
    name: 'Tagesgeld',
    icon: '💾',
    yield: 3.0,
    risk: 'Sehr niedrig',
    riskLevel: 1,
    liquidity: 'Täglich',
    description: 'Sichere Anlage, sofort verfügbar'
  },
  {
    name: 'ETF (MSCI World)',
    icon: '📈',
    yield: 7.0,
    risk: 'Mittel',
    riskLevel: 5,
    liquidity: 'Täglich',
    description: 'Diversifiziertes Aktienportfolio, historisch ~7% p.a.'
  },
  {
    name: 'Staatsanleihen (10J)',
    icon: '🏛️',
    yield: 2.5,
    risk: 'Sehr niedrig',
    riskLevel: 1,
    liquidity: 'Börse',
    description: 'Sehr sichere Staatsanleihen'
  },
  {
    name: 'Unternehmensanleihen',
    icon: '📊',
    yield: 4.5,
    risk: 'Niedrig-Mittel',
    riskLevel: 3,
    liquidity: 'Börse',
    description: 'Gute Rendite bei moderatem Risiko'
  }
];

export default function AlternativeInvestments({ results, investmentAmount }) {
  const nettoRendite = results.nettoRendite || 0;
  const eigenkapital = investmentAmount || results.gesamtinvestition || 250000;

  // Investitionen mit Yields berechnen
  const investments = useMemo(() => {
    return INVESTMENTS.map((inv, idx) => {
      const yieldValue = idx === 0 ? nettoRendite : inv.yield;
      const annualReturn = eigenkapital * (yieldValue / 100);
      const monthlyReturn = annualReturn / 12;
      const tenYearReturn = eigenkapital * ((1 + yieldValue / 100) ** 10 - 1);

      return {
        ...inv,
        yield: yieldValue,
        annualReturn,
        monthlyReturn,
        tenYearReturn
      };
    });
  }, [nettoRendite, eigenkapital]);

  const bestInvestment = investments.reduce((best, curr) =>
    curr.yield > best.yield ? curr : best
  );

  const chartData = investments.map(inv => ({
    name: inv.name.replace('(Deine Immobilie)', '').trim(),
    'Rendite': parseFloat(inv.yield.toFixed(2)),
    'Risiko': inv.riskLevel
  }));

  const returnComparison = investments.map(inv => ({
    name: inv.name.replace('(Deine Immobilie)', '').trim(),
    'Monatlich': Math.round(inv.monthlyReturn),
    'Jährlich': Math.round(inv.annualReturn),
    'Nach 10 Jahren': Math.round(inv.tenYearReturn)
  }));

  const riskReturn = investments.map(inv => ({
    name: inv.name.replace('(Deine Immobilie)', '').trim(),
    x: inv.riskLevel,
    y: inv.yield
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <DollarSign className="w-5 h-5" />
            <div>
              <h3 className="font-semibold">Alternative Investitionen</h3>
              <p className="text-sm text-emerald-100">Vergleich mit anderen Anlageformen</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Legende Investment Amount */}
          <div className="bg-slate-50 rounded-lg p-4 mb-6 border border-slate-200">
            <p className="text-sm text-gray-600">Vergleichsbasis:</p>
            <p className="text-lg font-bold text-gray-900">
              {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(eigenkapital)}
            </p>
          </div>

          {/* Top Cards */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            {/* Best Yield */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border-2 border-green-200"
            >
              <p className="text-xs text-gray-600 mb-2">Beste Rendite</p>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-2xl font-bold text-green-700">{bestInvestment.yield.toFixed(2)}%</p>
                  <p className="text-sm text-gray-600 mt-1">{bestInvestment.name}</p>
                </div>
                <span className="text-3xl">{bestInvestment.icon}</span>
              </div>
            </motion.div>

            {/* Annual Return */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border-2 border-blue-200"
            >
              <p className="text-xs text-gray-600 mb-2">Jährlicher Ertrag (Immobilie)</p>
              <div>
                <p className="text-2xl font-bold text-blue-700">
                  {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(
                    investments[0].annualReturn
                  )}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(
                    investments[0].monthlyReturn
                  )}/Monat
                </p>
              </div>
            </motion.div>
          </div>

          {/* Renditen Vergleich */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-4">Rendite-Vergleich</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  interval={0}
                  tick={{ fontSize: 12 }}
                />
                <YAxis label={{ value: 'Rendite (%)', angle: -90, position: 'insideLeft' }} />
                <Tooltip formatter={(value) => `${value.toFixed(2)}%`} />
                <Bar dataKey="Rendite" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Absolute Returns */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-4">Absolute Erträge</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4 text-gray-600">Investition</th>
                    <th className="text-right py-3 px-4 text-gray-600">Monatlich</th>
                    <th className="text-right py-3 px-4 text-gray-600">Jährlich</th>
                    <th className="text-right py-3 px-4 text-gray-600">Nach 10 Jahren</th>
                  </tr>
                </thead>
                <tbody>
                  {investments.map((inv, idx) => (
                    <tr key={idx} className={idx === 0 ? 'bg-blue-50 border-b border-blue-100' : 'border-b border-gray-100'}>
                      <td className="py-3 px-4 font-semibold text-gray-900">{inv.name.replace('(Deine Immobilie)', '').trim()}</td>
                      <td className="text-right py-3 px-4">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(inv.monthlyReturn)}
                      </td>
                      <td className="text-right py-3 px-4">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(inv.annualReturn)}
                      </td>
                      <td className="text-right py-3 px-4 font-semibold">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(inv.tenYearReturn)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Risk-Return Matrix */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-4">Risiko-Rendite-Verhältnis</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={investments.map((inv, idx) => ({
                name: inv.name.replace('(Deine Immobilie)', '').trim(),
                'Risiko Level': inv.riskLevel,
                'Rendite': inv.yield
              }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} interval={0} tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" label={{ value: 'Rendite (%)', angle: -90, position: 'insideLeft' }} />
                <YAxis yAxisId="right" orientation="right" label={{ value: 'Risiko Level', angle: 90, position: 'insideRight' }} />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="Rendite" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                <Bar yAxisId="right" dataKey="Risiko Level" fill="#f59e0b" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Fazit */}
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-4 border border-slate-200">
            <h4 className="font-semibold text-gray-900 mb-3">📌 Fazit</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="font-bold text-blue-600 mt-0.5">→</span>
                <span>Die <strong>Mietrendite ({nettoRendite.toFixed(2)}%)</strong> bietet langfristiges Vermögensaufbau + Wertsteigerung</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-emerald-600 mt-0.5">→</span>
                <span>Immobilien sind weniger liquid als ETFs, bieten aber <strong>Hebeleffekt durch Finanzierung</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-purple-600 mt-0.5">→</span>
                <span>Eine <strong>diversifizierte Strategie</strong> mit mehreren Anlageformen ist meist optimal</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}