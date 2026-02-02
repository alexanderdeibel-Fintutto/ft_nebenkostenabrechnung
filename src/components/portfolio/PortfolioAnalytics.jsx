import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, AlertCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function PortfolioAnalytics({ scenarios = [] }) {
  const [portfolio, setPortfolio] = useState(null);

  useEffect(() => {
    analyzePortfolio();
  }, [scenarios]);

  const analyzePortfolio = () => {
    if (scenarios.length === 0) return;

    const totalInvested = scenarios.reduce((sum, s) => sum + (s.inputs?.kaufpreis || 0), 0);
    const totalMonthlyRent = scenarios.reduce((sum, s) => sum + (s.inputs?.monatsmiete || 0), 0);
    const avgYield = scenarios.reduce((sum, s) => sum + (s.results?.bruttoRendite || 0), 0) / scenarios.length;
    const totalCashflow = scenarios.reduce((sum, s) => sum + (s.results?.cashflowMonatlich || 0), 0);

    // Diversification by property type
    const diversification = scenarios.reduce((acc, s) => {
      const type = s.inputs?.immobilientyp || 'Unknown';
      const existing = acc.find(d => d.name === type);
      if (existing) {
        existing.value += s.inputs?.kaufpreis || 0;
      } else {
        acc.push({ name: type, value: s.inputs?.kaufpreis || 0 });
      }
      return acc;
    }, []);

    // Risk analysis
    const risks = scenarios.map(s => ({
      title: s.title,
      risk: s.results?.cashflowMonatlich < 0 ? 'High' : 'Low'
    }));

    setPortfolio({
      totalInvested,
      totalMonthlyRent,
      avgYield,
      totalCashflow,
      diversification,
      risks,
      count: scenarios.length
    });
  };

  if (!portfolio) {
    return <div className="text-center py-8 text-gray-600">📊 Analysiere Portfolio...</div>;
  }

  const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* KPIs */}
      <div className="grid md:grid-cols-4 gap-4">
        {[
          { label: 'Investiert', value: `€${(portfolio.totalInvested / 1000000).toFixed(1)}M` },
          { label: 'Ø Rendite', value: `${portfolio.avgYield.toFixed(2)}%` },
          { label: 'Ø Cashflow', value: `€${(portfolio.totalCashflow / 1000).toFixed(0)}k/Monat` },
          { label: 'Immobilien', value: portfolio.count }
        ].map((kpi, idx) => (
          <Card key={idx} className="glass">
            <CardContent className="p-4">
              <p className="text-sm text-gray-600">{kpi.label}</p>
              <p className="text-2xl font-bold text-indigo-600 mt-1">{kpi.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Diversification */}
      <Card className="glass">
        <CardContent className="p-6">
          <h3 className="font-bold text-gray-900 mb-4">🎯 Portfolio-Diversifikation</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={portfolio.diversification}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: €${(value / 1000000).toFixed(1)}M`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {portfolio.diversification.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `€${(value / 1000000).toFixed(1)}M`} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Risk Analysis */}
      <Card className="glass">
        <CardContent className="p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            Risiko-Übersicht
          </h3>
          <div className="space-y-2">
            {portfolio.risks.map((risk, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-900">{risk.title}</span>
                <span
                  className={`text-xs font-bold px-2 py-1 rounded ${
                    risk.risk === 'High'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {risk.risk}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tax Optimization Recommendation */}
      <Card className="glass border-2 border-yellow-500">
        <CardContent className="p-6">
          <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
            💡 Steuer-Optimierung
          </h3>
          <p className="text-sm text-gray-700 leading-relaxed">
            Mit deinem Portfolio-Cashflow von €{(portfolio.totalCashflow / 1000).toFixed(0)}k/Monat empfehlen wir:
            <br />
            • Abschreibungsoptimierung prüfen
            <br />
            • Gestaltungspotential mit Kostenaufteilung nutzen
            <br />
            • Finanzierungsstruktur überprüfen
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}