import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Download, Eye, Plus, X, BarChart3, TrendingUp } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const AVAILABLE_METRICS = [
  { id: 'bruttoRendite_gesamt', label: 'Brutto-Rendite', category: 'Rendite' },
  { id: 'nettoRendite', label: 'Netto-Rendite', category: 'Rendite' },
  { id: 'eigenkapitalRendite', label: 'Eigenkapitalrendite', category: 'Rendite' },
  { id: 'kaufpreis', label: 'Kaufpreis', category: 'Investment' },
  { id: 'gesamtinvestition', label: 'Gesamtinvestition', category: 'Investment' },
  { id: 'jahresmiete_netto', label: 'Effektive Jahresmiete', category: 'Einnahmen' },
  { id: 'reinertrag', label: 'Reinertrag', category: 'Cashflow' },
  { id: 'cashflow_monat', label: 'Monatlicher Cashflow', category: 'Cashflow' },
  { id: 'laufende_kosten', label: 'Laufende Kosten', category: 'Kosten' },
  { id: 'kaufpreisfaktor', label: 'Kaufpreisfaktor', category: 'Kennzahlen' }
];

const CHART_TYPES = [
  { id: 'rendite_comparison', label: 'Rendite-Vergleich', type: 'bar' },
  { id: 'cashflow_breakdown', label: 'Cashflow-Aufschlüsselung', type: 'pie' },
  { id: 'investment_roi', label: 'Investment & ROI', type: 'line' }
];

export default function CustomReportBuilder({ scenarios, onClose }) {
  const [reportName, setReportName] = useState('');
  const [selectedScenarios, setSelectedScenarios] = useState([]);
  const [selectedMetrics, setSelectedMetrics] = useState([]);
  const [selectedCharts, setSelectedCharts] = useState([]);
  const [includeVersions, setIncludeVersions] = useState(false);
  const [exporting, setExporting] = useState(false);

  const toggleScenario = (scenarioId) => {
    setSelectedScenarios(prev =>
      prev.includes(scenarioId)
        ? prev.filter(id => id !== scenarioId)
        : [...prev, scenarioId]
    );
  };

  const toggleMetric = (metricId) => {
    setSelectedMetrics(prev =>
      prev.includes(metricId)
        ? prev.filter(id => id !== metricId)
        : [...prev, metricId]
    );
  };

  const toggleChart = (chartId) => {
    setSelectedCharts(prev =>
      prev.includes(chartId)
        ? prev.filter(id => id !== chartId)
        : [...prev, chartId]
    );
  };

  const handleExport = async (format) => {
    if (!reportName.trim() || selectedScenarios.length === 0) {
      alert('Bitte gib einen Namen ein und wähle mindestens ein Szenario');
      return;
    }

    setExporting(true);
    try {
      const scenariosData = scenarios.filter(s => selectedScenarios.includes(s.id));

      if (format === 'pdf') {
        const response = await base44.functions.invoke('generateCustomReport', {
          reportName,
          scenarios: scenariosData,
          metrics: selectedMetrics,
          charts: selectedCharts,
          includeVersions
        });

        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportName.replace(/\s+/g, '-')}-${Date.now()}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      } else if (format === 'csv') {
        const csv = generateCSV(scenariosData);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportName.replace(/\s+/g, '-')}-${Date.now()}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      }

      alert('✅ Bericht erfolgreich exportiert!');
    } catch (error) {
      console.error('Export error:', error);
      alert('Fehler beim Export');
    } finally {
      setExporting(false);
    }
  };

  const generateCSV = (scenariosData) => {
    const headers = ['Szenario', ...selectedMetrics.map(m => 
      AVAILABLE_METRICS.find(am => am.id === m)?.label || m
    )];

    const rows = scenariosData.map(scenario => [
      scenario.title,
      ...selectedMetrics.map(metric => scenario.results?.[metric] || 'N/A')
    ]);

    return [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
  };

  const metricsByCategory = AVAILABLE_METRICS.reduce((acc, metric) => {
    if (!acc[metric.category]) acc[metric.category] = [];
    acc[metric.category].push(metric);
    return acc;
  }, {});

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-2xl w-full max-w-4xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 text-white flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6" />
            <div>
              <h3 className="text-lg font-semibold">Benutzerdefinierten Bericht erstellen</h3>
              <p className="text-sm text-indigo-100">Wähle Szenarien, Kennzahlen und Diagramme</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Report Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">Berichtsname</label>
            <input
              type="text"
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
              placeholder="z.B. 'Portfolio Vergleich Q1 2026'"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Scenario Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Szenarien auswählen ({selectedScenarios.length})
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-3">
              {scenarios.map(scenario => (
                <button
                  key={scenario.id}
                  onClick={() => toggleScenario(scenario.id)}
                  className={`text-left px-3 py-2 rounded-lg text-sm transition ${
                    selectedScenarios.includes(scenario.id)
                      ? 'bg-indigo-100 border-2 border-indigo-500'
                      : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {scenario.title}
                </button>
              ))}
            </div>
          </div>

          {/* Metrics Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Kennzahlen auswählen ({selectedMetrics.length})
            </label>
            <div className="space-y-3">
              {Object.entries(metricsByCategory).map(([category, metrics]) => (
                <div key={category}>
                  <p className="text-xs font-medium text-gray-500 mb-1">{category}</p>
                  <div className="flex flex-wrap gap-2">
                    {metrics.map(metric => (
                      <button
                        key={metric.id}
                        onClick={() => toggleMetric(metric.id)}
                        className={`px-3 py-1 rounded-full text-xs transition ${
                          selectedMetrics.includes(metric.id)
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {metric.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Diagramme einbinden ({selectedCharts.length})
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CHART_TYPES.map(chart => (
                <button
                  key={chart.id}
                  onClick={() => toggleChart(chart.id)}
                  className={`p-3 rounded-lg text-sm transition ${
                    selectedCharts.includes(chart.id)
                      ? 'bg-purple-100 border-2 border-purple-500'
                      : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <BarChart3 className="w-5 h-5 mx-auto mb-1" />
                  <p className="font-medium text-xs">{chart.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Options */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="includeVersions"
              checked={includeVersions}
              onChange={(e) => setIncludeVersions(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded"
            />
            <label htmlFor="includeVersions" className="text-sm text-gray-700">
              Versionshistorie einschließen
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="border-t border-gray-200 p-4 flex gap-3">
          <Button onClick={onClose} variant="outline" className="flex-1">
            Abbrechen
          </Button>
          <Button
            onClick={() => handleExport('csv')}
            disabled={exporting || !reportName || selectedScenarios.length === 0}
            variant="outline"
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" />
            CSV Export
          </Button>
          <Button
            onClick={() => handleExport('pdf')}
            disabled={exporting || !reportName || selectedScenarios.length === 0}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
          >
            <Download className="w-4 h-4 mr-2" />
            PDF Export
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}