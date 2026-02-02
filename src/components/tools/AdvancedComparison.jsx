import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GitCompare, TrendingUp, TrendingDown, Minus, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AdvancedComparison({ scenarios, versions = [] }) {
  const [compareMode, setCompareMode] = useState('scenarios'); // 'scenarios' or 'versions'
  const [selectedItems, setSelectedItems] = useState([]);

  const items = compareMode === 'scenarios' ? scenarios : versions;

  const toggleItem = (id) => {
    setSelectedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const selectedData = items.filter(item => selectedItems.includes(item.id));

  const comparisonMetrics = [
    { key: 'bruttoRendite_gesamt', label: 'Brutto-Rendite', format: (v) => `${v?.toFixed(2)}%`, higherBetter: true },
    { key: 'nettoRendite', label: 'Netto-Rendite', format: (v) => `${v?.toFixed(2)}%`, higherBetter: true },
    { key: 'kaufpreis', label: 'Kaufpreis', format: (v) => `${v?.toLocaleString('de-DE')}€`, higherBetter: false },
    { key: 'reinertrag', label: 'Reinertrag', format: (v) => `${v?.toLocaleString('de-DE')}€`, higherBetter: true },
    { key: 'cashflow_monat', label: 'Cashflow/Monat', format: (v) => `${v?.toLocaleString('de-DE')}€`, higherBetter: true }
  ];

  const chartData = selectedData.map(item => ({
    name: item.title || `Version ${item.version_number}`,
    'Brutto-Rendite': item.results?.bruttoRendite_gesamt,
    'Netto-Rendite': item.results?.nettoRendite,
    'Eigenkapitalrendite': item.results?.eigenkapitalRendite
  }));

  const getBestValue = (metricKey, higherBetter) => {
    const values = selectedData.map(d => d.results?.[metricKey]).filter(v => v != null);
    if (values.length === 0) return null;
    return higherBetter ? Math.max(...values) : Math.min(...values);
  };

  const getDifference = (current, previous, metricKey) => {
    const curr = current.results?.[metricKey];
    const prev = previous.results?.[metricKey];
    if (curr == null || prev == null) return null;
    return ((curr - prev) / prev) * 100;
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex gap-2">
        <Button
          onClick={() => setCompareMode('scenarios')}
          variant={compareMode === 'scenarios' ? 'default' : 'outline'}
        >
          Szenarien vergleichen
        </Button>
        <Button
          onClick={() => setCompareMode('versions')}
          variant={compareMode === 'versions' ? 'default' : 'outline'}
          disabled={versions.length === 0}
        >
          Versionen vergleichen
        </Button>
      </div>

      {/* Item Selection */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">
          Wähle {compareMode === 'scenarios' ? 'Szenarien' : 'Versionen'} zum Vergleichen
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {items.map(item => (
            <button
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`p-3 rounded-lg border-2 text-left transition ${
                selectedItems.includes(item.id)
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="font-medium text-sm">
                {item.title || `Version ${item.version_number}`}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {item.results?.bruttoRendite_gesamt?.toFixed(2)}% Rendite
              </p>
            </button>
          ))}
        </div>
      </div>

      {selectedData.length >= 2 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Chart */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Rendite-Vergleich</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Brutto-Rendite" fill="#6366f1" />
                <Bar dataKey="Netto-Rendite" fill="#8b5cf6" />
                <Bar dataKey="Eigenkapitalrendite" fill="#ec4899" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Comparison Table */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                      Kennzahl
                    </th>
                    {selectedData.map((item, idx) => (
                      <th key={item.id} className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                        {item.title || `Version ${item.version_number}`}
                        {idx > 0 && compareMode === 'versions' && (
                          <span className="block text-xs text-gray-500 font-normal">vs. Vorherige</span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {comparisonMetrics.map(metric => {
                    const bestValue = getBestValue(metric.key, metric.higherBetter);
                    return (
                      <tr key={metric.key} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {metric.label}
                        </td>
                        {selectedData.map((item, idx) => {
                          const value = item.results?.[metric.key];
                          const isBest = value === bestValue;
                          const diff = idx > 0 && compareMode === 'versions' 
                            ? getDifference(item, selectedData[idx - 1], metric.key)
                            : null;

                          return (
                            <td key={item.id} className="px-4 py-3 text-right">
                              <div className="flex flex-col items-end gap-1">
                                <span className={`text-sm font-semibold ${isBest ? 'text-green-600' : 'text-gray-900'}`}>
                                  {metric.format(value)}
                                  {isBest && ' ✓'}
                                </span>
                                {diff !== null && (
                                  <span className={`text-xs flex items-center gap-1 ${
                                    diff > 0 ? 'text-green-600' : diff < 0 ? 'text-red-600' : 'text-gray-500'
                                  }`}>
                                    {diff > 0 ? <TrendingUp className="w-3 h-3" /> : 
                                     diff < 0 ? <TrendingDown className="w-3 h-3" /> : 
                                     <Minus className="w-3 h-3" />}
                                    {Math.abs(diff).toFixed(1)}%
                                  </span>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-200">
            <p className="text-sm font-semibold text-indigo-900 mb-2">
              📊 Vergleichsanalyse
            </p>
            <p className="text-sm text-indigo-700">
              {selectedData.length} {compareMode === 'scenarios' ? 'Szenarien' : 'Versionen'} im Vergleich. 
              {compareMode === 'versions' && selectedData.length > 1 && (
                <> Änderungen zwischen Versionen werden als prozentuale Differenz angezeigt.</>
              )}
            </p>
          </div>
        </motion.div>
      )}

      {selectedData.length < 2 && (
        <div className="text-center py-12 text-gray-500">
          <GitCompare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p>Wähle mindestens 2 {compareMode === 'scenarios' ? 'Szenarien' : 'Versionen'} zum Vergleichen</p>
        </div>
      )}
    </div>
  );
}