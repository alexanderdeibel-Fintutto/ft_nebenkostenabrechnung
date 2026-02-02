import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Target } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function ConversionAnalytics() {
  const [conversionData, setConversionData] = useState(null);
  const [funnelData, setFunnelData] = useState([
    { stage: 'Quick Check', users: 1234, conversion: '100%' },
    { stage: 'Detailed Wizard', users: 567, conversion: '46%' },
    { stage: 'Premium View', users: 234, conversion: '41%' },
    { stage: 'Purchase', users: 89, conversion: '38%' }
  ]);

  useEffect(() => {
    loadConversionData();
  }, []);

  const loadConversionData = async () => {
    try {
      // In real app, fetch from analytics backend
      const mockData = {
        totalCalculations: 1234,
        uniqueUsers: 856,
        premiumConversion: 0.38,
        avgSessionDuration: 312,
        repeatUserRate: 0.42
      };
      setConversionData(mockData);
    } catch (err) {
      console.error('Error loading conversion data:', err);
    }
  };

  if (!conversionData) return null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-4">
          <Target className="w-6 h-6 text-indigo-600" />
          Conversion Analytics
        </h2>
      </div>

      {/* KPIs */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { label: 'Berechnungen', value: conversionData.totalCalculations.toLocaleString() },
          { label: 'Premium-Rate', value: `${(conversionData.premiumConversion * 100).toFixed(1)}%` },
          { label: 'Wiederholer', value: `${(conversionData.repeatUserRate * 100).toFixed(0)}%` }
        ].map((kpi, idx) => (
          <Card key={idx} className="glass">
            <CardContent className="p-6">
              <p className="text-sm text-gray-600 mb-2">{kpi.label}</p>
              <p className="text-3xl font-bold text-indigo-600">{kpi.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Conversion Funnel */}
      <Card className="glass">
        <CardContent className="p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Konvertierungs-Trichter
          </h3>
          <div className="space-y-3">
            {funnelData.map((stage, idx) => (
              <motion.div
                key={idx}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="origin-left"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-900">{stage.stage}</span>
                  <span className="text-sm text-gray-600">{stage.users.toLocaleString()} | {stage.conversion}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 h-2 rounded-full"
                    style={{ width: `${parseInt(stage.conversion) * (100 - idx * 15) / 100}%` }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}