import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, TrendingDown, BarChart3, Sparkles, Loader } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function AdvancedAnalytics({ inputs, results }) {
  const [activeChart, setActiveChart] = useState('returns');
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateProjection = () => {
    const years = [];
    let currentValue = parseFloat(inputs.kaufpreis || 0);
    const appreciation = 0.03; // 3% annual appreciation
    const rental = (inputs.miete_kalt || inputs.monatsmiete || 0) * 12;

    for (let i = 0; i <= 10; i++) {
      years.push({
        year: i,
        propertyValue: Math.round(currentValue * Math.pow(1 + appreciation, i)),
        cumulativeRental: Math.round(rental * i),
        netWealth: Math.round(currentValue * Math.pow(1 + appreciation, i) + rental * i - (inputs.kaufpreis || 0))
      });
    }
    return years;
  };

  const projectionData = generateProjection();

  const getAIAnalysis = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('analyzeScenarioWithAI', {
        inputs,
        results
      });

      if (response.data.success) {
        setAiAnalysis(response.data.analysis);
        toast.success('🤖 KI-Analyse abgeschlossen');
      }
    } catch (err) {
      console.error('AI analysis error:', err);
      toast.error('Fehler bei KI-Analyse');
    } finally {
      setLoading(false);
    }
  };

  const metrics = [
    {
      label: 'Kaufpreisfaktor',
      value: results.kaufpreisfaktor?.toFixed(1) + 'x',
      change: results.kaufpreisfaktor < 20 ? '✅ Gut' : '⚠️ Hoch',
      icon: TrendingUp,
      color: 'text-green-600'
    },
    {
      label: 'Cashflow/Monat',
      value: `€${results.cashflowMonatlich?.toLocaleString('de-DE')}`,
      change: results.cashflowMonatlich >= 0 ? '✅ Positiv' : '❌ Negativ',
      icon: TrendingDown,
      color: results.cashflowMonatlich >= 0 ? 'text-green-600' : 'text-red-600'
    },
    {
      label: 'Brutto-Rendite',
      value: results.bruttoRendite?.toFixed(2) + '%',
      change: results.bruttoRendite >= 5 ? '✅ Stark' : '⚠️ Schwach',
      icon: BarChart3,
      color: 'text-blue-600'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid md:grid-cols-3 gap-4"
      >
        {metrics.map((metric, idx) => (
          <Card key={idx} className="glass hover:shadow-lg transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-gray-600 font-medium">{metric.label}</p>
                <metric.icon className={`w-5 h-5 ${metric.color}`} />
              </div>
              <p className={`text-3xl font-bold ${metric.color} mb-2`}>{metric.value}</p>
              <p className="text-xs text-gray-600">{metric.change}</p>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* Chart Selector */}
      <div className="flex gap-2 flex-wrap">
        {[
          { id: 'returns', label: '📊 Renditen' },
          { id: 'projection', label: '📈 10-Jahr Prognose' }
        ].map((chart) => (
          <Button
            key={chart.id}
            onClick={() => setActiveChart(chart.id)}
            variant={activeChart === chart.id ? 'default' : 'outline'}
            className={activeChart === chart.id ? 'bg-indigo-600 text-white' : ''}
          >
            {chart.label}
          </Button>
        ))}
      </div>

      {/* Charts */}
      {activeChart === 'returns' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <h3 className="font-bold text-gray-900 mb-4">Rendite-Vergleich</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[
              {
                name: 'Vergleich',
                'Brutto-Rendite': results.bruttoRendite || 0,
                'Netto-Rendite': results.nettoRendite || 0,
                'Zielrendite': 5
              }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis label={{ value: '%', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value) => value.toFixed(2) + '%'} />
              <Legend />
              <Bar dataKey="Brutto-Rendite" fill="#8b5cf6" />
              <Bar dataKey="Netto-Rendite" fill="#6366f1" />
              <Bar dataKey="Zielrendite" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {activeChart === 'projection' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <h3 className="font-bold text-gray-900 mb-4">10-Jahres Vermögensaufbau</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={projectionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" label={{ value: 'Jahre', position: 'insideRight', offset: -10 }} />
              <YAxis label={{ value: '€', angle: -90, position: 'insideLeft' }} />
              <Tooltip
                formatter={(value) => `€${(value / 1000).toFixed(0)}k`}
                labelFormatter={(label) => `Jahr ${label}`}
              />
              <Legend />
              <Line type="monotone" dataKey="propertyValue" stroke="#8b5cf6" name="Immobilienwert" />
              <Line type="monotone" dataKey="netWealth" stroke="#10b981" name="Netto Vermögen" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* AI Analysis */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-yellow-500" />
            KI-Analyse
          </h3>
          <Button
            onClick={getAIAnalysis}
            disabled={loading}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Analysiert...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Jetzt analysieren
              </>
            )}
          </Button>
        </div>

        {aiAnalysis && (
          <Card className="glass">
            <CardContent className="p-6 prose prose-sm max-w-none">
              <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {aiAnalysis}
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
}