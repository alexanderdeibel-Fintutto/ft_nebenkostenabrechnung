import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Clock, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function LiquidityAnalysis({ results }) {
  const eigenkapital = results.eigenkapital || results.gesamtinvestition || 250000;
  const cashflowMonat = results.cashflow_monat || 0;
  const cashflowJahr = results.reinertrag || 0;
  const tilgung = results.finanzierung?.tilgung_jahr || 0;
  const vermoegenszuwachs = tilgung + (cashflowJahr * 0.3); // Vereinfachte Wertsteigerung
  
  // Breakeven berechnung
  const months = useMemo(() => {
    if (cashflowMonat <= 0) return Infinity;
    return Math.ceil(eigenkapital / cashflowMonat);
  }, [eigenkapital, cashflowMonat]);

  const years = Math.ceil(months / 12);

  // 10-Jahres Projektion
  const projectionData = useMemo(() => {
    const data = [];
    for (let year = 0; year <= 10; year++) {
      const cumulativeCashflow = cashflowJahr * year;
      const cumulativeTilgung = tilgung * year;
      const wertSteigerung = (results.gesamtinvestition || 0) * (0.02 * year); // 2% p.a.
      const nettoVermoegen = cumulativeCashflow + cumulativeTilgung + wertSteigerung;
      const kapitalBindung = Math.max(0, eigenkapital - cumulativeCashflow);

      data.push({
        year,
        cashflow: cumulativeCashflow,
        tilgung: cumulativeTilgung,
        vermogen: nettoVermoegen,
        kapitalBindung: kapitalBindung,
        kapitalBebunden: eigenkapital - kapitalBindung
      });
    }
    return data;
  }, [cashflowJahr, tilgung, eigenkapital, results.gesamtinvestition]);

  const liquidityMetrics = useMemo(() => {
    const roi = eigenkapital > 0 ? (cashflowJahr / eigenkapital) * 100 : 0;
    const breakEvenMonths = months === Infinity ? '∞' : months;
    const breakEvenYears = years === Infinity ? '∞' : years;
    
    return {
      roi,
      breakEvenMonths,
      breakEvenYears,
      monthlyReturn: cashflowMonat,
      annualReturn: cashflowJahr,
      cappitalAtRisk: eigenkapital,
      liquidityScore: calculateLiquidityScore(months, results.eigenkapitalRendite || 0)
    };
  }, [eigenkapital, cashflowJahr, cashflowMonat, months, years, results.eigenkapitalRendite]);

  function calculateLiquidityScore(months, ekRendite) {
    if (months < 60) return 'Sehr schnell';
    if (months < 120) return 'Schnell';
    if (months < 240) return 'Moderat';
    if (months < 360) return 'Langsam';
    return 'Sehr langsam';
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5" />
            <div>
              <h3 className="font-semibold">Liquiditätsanalyse</h3>
              <p className="text-sm text-cyan-100">Wie schnell amortisiert sich deine Investition?</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Top Metrics */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <motion.div whileHover={{ scale: 1.02 }} className="bg-blue-50 rounded-xl p-4 border border-blue-100">
              <p className="text-xs text-gray-600 mb-2">Kapitalgebunden</p>
              <p className="text-2xl font-bold text-blue-600">
                {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(eigenkapital)}
              </p>
              <p className="text-xs text-gray-500 mt-2">Dein Eigenkapital</p>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} className="bg-green-50 rounded-xl p-4 border border-green-100">
              <p className="text-xs text-gray-600 mb-2">ROI p.a.</p>
              <p className="text-2xl font-bold text-green-600">{liquidityMetrics.roi.toFixed(2)}%</p>
              <p className="text-xs text-gray-500 mt-2">Return on Investment</p>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} className="bg-purple-50 rounded-xl p-4 border border-purple-100">
              <p className="text-xs text-gray-600 mb-2">Amortisation</p>
              <p className="text-2xl font-bold text-purple-600">
                {liquidityMetrics.breakEvenYears === '∞' ? '> 30J' : `${liquidityMetrics.breakEvenYears}J`}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {liquidityMetrics.breakEvenMonths === '∞' ? '' : `${liquidityMetrics.breakEvenMonths} Monate`}
              </p>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} className="bg-orange-50 rounded-xl p-4 border border-orange-100">
              <p className="text-xs text-gray-600 mb-2">Liquiditätsgeschwindigkeit</p>
              <Badge className="bg-orange-600 text-white mb-2 block w-fit">
                {liquidityMetrics.liquidityScore}
              </Badge>
              <p className="text-xs text-gray-500">Kapitalrückfluss-Tempo</p>
            </motion.div>
          </div>

          {/* Breakeven Visualization */}
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-4 mb-6 border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-gray-900">⏱️ Breakeven-Punkt</h4>
              <Clock className="w-5 h-5 text-gray-400" />
            </div>
            
            {months === Infinity ? (
              <p className="text-red-600 font-semibold">
                ⚠️ Negative Cashflow - Eigenkapital wird nicht zurückgewonnen
              </p>
            ) : (
              <div>
                <p className="text-lg font-bold text-gray-900 mb-2">
                  Nach {liquidityMetrics.breakEvenYears} Jahren und {months % 12} Monaten
                </p>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((years / 30) * 100, 100)}%` }}
                    transition={{ duration: 1.5, delay: 0.2 }}
                    className="h-full bg-gradient-to-r from-green-400 to-blue-500"
                  />
                </div>
                <p className="text-xs text-gray-600 mt-2">
                  Dein Eigenkapital ist dann durch Mieteinnahmen zurückgewonnen
                </p>
              </div>
            )}
          </div>

          {/* 10-Jahres Projektion */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-4">10-Jahres-Projektion: Vermögensaufbau</h4>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={projectionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" label={{ value: 'Jahre', position: 'insideBottomRight', offset: -5 }} />
                <YAxis
                  label={{ value: 'EUR', angle: -90, position: 'insideLeft' }}
                  tickFormatter={(val) => (val / 1000).toFixed(0) + 'K'}
                />
                <Tooltip
                  formatter={(value) =>
                    new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value)
                  }
                  labelFormatter={(label) => `Jahr ${label}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="vermogen"
                  stroke="#10b981"
                  strokeWidth={3}
                  name="Kumulatives Vermögen"
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="kapitalBindung"
                  stroke="#ef4444"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="Noch gebundenes Kapital"
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Jahresweise Aufschlüsselung */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-4">Detaillierte Jahresübersicht</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4 text-gray-600">Jahr</th>
                    <th className="text-right py-3 px-4 text-gray-600">Kumulativer Cashflow</th>
                    <th className="text-right py-3 px-4 text-gray-600">Tilgung</th>
                    <th className="text-right py-3 px-4 text-gray-600">Vermögensaufbau</th>
                    <th className="text-right py-3 px-4 text-gray-600">Noch gebunden</th>
                  </tr>
                </thead>
                <tbody>
                  {projectionData.map((row, idx) => (
                    <tr key={idx} className={row.year % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="py-3 px-4 font-semibold text-gray-900">{row.year}</td>
                      <td className="text-right py-3 px-4">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(row.cashflow)}
                      </td>
                      <td className="text-right py-3 px-4">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(row.tilgung)}
                      </td>
                      <td className="text-right py-3 px-4 font-semibold text-green-600">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(row.vermogen)}
                      </td>
                      <td className="text-right py-3 px-4">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(row.kapitalBindung)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Fazit */}
          <div className="bg-cyan-50 rounded-xl p-4 border border-cyan-200">
            <h4 className="font-semibold text-gray-900 mb-3">📊 Liquiditäts-Fazit</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="font-bold text-cyan-600 mt-0.5">→</span>
                <span>
                  Dein <strong>Eigenkapital ist für {liquidityMetrics.breakEvenYears === '∞' ? '> 30 Jahre' : `ca. ${liquidityMetrics.breakEvenYears} Jahre`}</strong> gebunden
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-cyan-600 mt-0.5">→</span>
                <span>
                  Mit <strong>{liquidityMetrics.roi.toFixed(2)}% ROI p.a.</strong> ist die Rendite {liquidityMetrics.roi > 6 ? 'sehr attraktiv' : liquidityMetrics.roi > 3 ? 'angemessen' : 'verbesserungswürdig'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-cyan-600 mt-0.5">→</span>
                <span>
                  Immobilien sind <strong>illiquide Anlagen</strong> - Liquidität durch Verkauf möglich (aber zeitaufwändig)
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}