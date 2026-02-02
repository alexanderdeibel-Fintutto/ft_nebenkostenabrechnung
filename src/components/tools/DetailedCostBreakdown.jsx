import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { ChevronDown } from 'lucide-react';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6'];

export default function DetailedCostBreakdown({ results }) {
  const [expandedItem, setExpandedItem] = useState(null);

  const costData = useMemo(() => {
    const annual = {
      hausgeld_nicht_umlegbar: results.hausgeld_nicht_umlegbar || 0,
      instandhaltung: results.instandhaltung_jahr || 0,
      nicht_umlagefaehig: results.nicht_umlagefaehige_kosten || 0
    };

    const total = annual.hausgeld_nicht_umlegbar + annual.instandhaltung + annual.nicht_umlagefaehig;

    return [
      {
        name: 'Nicht umlagefähiges Hausgeld',
        value: annual.hausgeld_nicht_umlegbar,
        percentage: total > 0 ? (annual.hausgeld_nicht_umlegbar / total) * 100 : 0,
        description: 'Anteil des Hausgeldes, das nicht auf Mieter umgelegt wird',
        icon: '🏢',
        monthly: annual.hausgeld_nicht_umlegbar / 12
      },
      {
        name: 'Instandhaltungsrücklage',
        value: annual.instandhaltung,
        percentage: total > 0 ? (annual.instandhaltung / total) * 100 : 0,
        description: 'Rücklage für zukünftige Reparaturen & Wartung',
        icon: '🔧',
        monthly: annual.instandhaltung / 12
      },
      {
        name: 'Weitere Kosten',
        value: annual.nicht_umlagefaehig,
        percentage: total > 0 ? (annual.nicht_umlagefaehig / total) * 100 : 0,
        description: 'Hausverwaltung, Kontoführung, sonstige Kosten',
        icon: '📋',
        monthly: annual.nicht_umlagefaehig / 12
      }
    ];
  }, [results]);

  const total = costData.reduce((sum, item) => sum + item.value, 0);
  const chartData = costData.map(item => ({
    name: item.name,
    value: item.value
  }));

  const monthlyBreakdown = costData.map(item => ({
    category: item.name.substring(0, 12),
    'Monatlich': Math.round(item.monthly)
  }));

  // Kosten als % der Jahresmiete
  const jahresmiete = results.jahresmiete_brutto || 1;
  const kostenQuote = (total / jahresmiete) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-orange-500 to-red-500 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center font-bold">
              📊
            </div>
            <div>
              <h3 className="font-semibold">Detaillierte Kostenaufschlüsselung</h3>
              <p className="text-sm text-orange-100">Transparenter Überblick über alle Bewirtschaftungskosten</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Top Cards */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 border border-red-100"
            >
              <p className="text-xs text-gray-600 mb-2">Gesamtkosten / Jahr</p>
              <p className="text-2xl font-bold text-red-600">
                {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(total)}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(total / 12)}/Monat
              </p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-4 border border-yellow-100"
            >
              <p className="text-xs text-gray-600 mb-2">Kostenquote</p>
              <p className="text-2xl font-bold text-amber-600">{kostenQuote.toFixed(1)}%</p>
              <p className="text-xs text-gray-500 mt-2">Der Jahresmiete</p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-100"
            >
              <p className="text-xs text-gray-600 mb-2">Reinertrag</p>
              <p className="text-2xl font-bold text-blue-600">
                {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(results.reinertrag || 0)}
              </p>
              <p className="text-xs text-gray-500 mt-2">{((results.reinertrag / results.jahresmiete_brutto) * 100).toFixed(1)}% von Miete</p>
            </motion.div>
          </div>

          {/* Pie Chart */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-4">Kostenverteilung</h4>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => 
                    new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value)
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Detaillierte Aufschlüsselung */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-3">Detaillierte Aufschlüsselung</h4>
            <div className="space-y-3">
              {costData.map((item, idx) => (
                <motion.div
                  key={idx}
                  className="border border-gray-200 rounded-lg overflow-hidden"
                  whileHover={{ x: 4 }}
                >
                  <button
                    onClick={() => setExpandedItem(expandedItem === idx ? null : idx)}
                    className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1 text-left">
                      <span className="text-2xl">{item.icon}</span>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-500">{item.description}</p>
                      </div>
                    </div>
                    <div className="text-right mr-4">
                      <p className="font-bold text-gray-900">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(item.value)}
                      </p>
                      <p className="text-sm text-gray-500">{item.percentage.toFixed(1)}%</p>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        expandedItem === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {expandedItem === idx && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-gray-50 border-t border-gray-200 p-4"
                    >
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-600 mb-1">Jährlich</p>
                          <p className="text-lg font-bold text-gray-900">
                            {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(item.value)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 mb-1">Monatlich</p>
                          <p className="text-lg font-bold text-gray-900">
                            {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(item.monthly)}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Monatliche Übersicht */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-4">Monatliche Kostenübersicht</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyBreakdown}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip
                  formatter={(value) =>
                    new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value)
                  }
                />
                <Bar dataKey="Monatlich" fill="#f97316" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Tipps */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h4 className="font-semibold text-gray-900 mb-3">💡 Tipps zur Kostenoptimierung</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">→</span>
                <span><strong>Instandhaltungsrücklage:</strong> {(results.instandhaltungsruecklage || 10).toFixed(1)}€/m² ist {(results.instandhaltungsruecklage || 10) < 8 ? 'niedrig' : (results.instandhaltungsruecklage || 10) > 15 ? 'hoch' : 'angemessen'}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">→</span>
                <span><strong>Kostenquote:</strong> {kostenQuote.toFixed(1)}% ist {kostenQuote < 30 ? 'sehr gut' : kostenQuote < 40 ? 'gut' : 'verbesserungswürdig'}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">→</span>
                <span><strong>Reinertrag:</strong> {((results.reinertrag / results.jahresmiete_brutto) * 100).toFixed(1)}% der Miete bleibt nach Kosten</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}