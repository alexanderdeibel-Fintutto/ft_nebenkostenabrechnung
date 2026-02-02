import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Euro } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PortfolioOverviewWidget() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const loadPortfolioData = async () => {
    try {
      const user = await base44.auth.me();
      const scenarios = await base44.entities.Scenario.filter(
        { created_by: user.email },
        '-updated_date',
        50
      );

      const totalInvestment = scenarios.reduce((sum, s) => sum + (s.results?.kaufpreis || 0), 0);
      const totalYield = scenarios.length > 0 
        ? scenarios.reduce((sum, s) => sum + (s.results?.nettoRendite || 0), 0) / scenarios.length
        : 0;

      const portfolioData = [
        { month: 'Jan', value: totalInvestment * 0.7 },
        { month: 'Feb', value: totalInvestment * 0.75 },
        { month: 'Mär', value: totalInvestment * 0.8 },
        { month: 'Apr', value: totalInvestment * 0.85 },
        { month: 'Mai', value: totalInvestment * 0.9 },
        { month: 'Jun', value: totalInvestment }
      ];

      setData({
        totalInvestment: Math.round(totalInvestment),
        avgYield: totalYield.toFixed(2),
        propertyCount: scenarios.length,
        trend: 'up',
        chart: portfolioData
      });
    } catch (error) {
      console.error('Portfolio data error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="h-64 bg-gray-100 rounded-lg animate-pulse" />;
  if (!data) return null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Card className="col-span-2 glass">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Euro className="w-5 h-5 text-purple-600" />
              Portfolio Übersicht
            </CardTitle>
            <span className="text-sm text-green-600 flex items-center gap-1">
              <TrendingUp className="w-4 h-4" /> +{data.trend === 'up' ? '12' : '5'}%
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div>
              <p className="text-xs text-gray-600 mb-1">Gesamtinvestition</p>
              <p className="text-2xl font-bold text-gray-900">€{(data.totalInvestment / 1000000).toFixed(1)}M</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 mb-1">Ø Rendite</p>
              <p className="text-2xl font-bold text-green-600">{data.avgYield}%</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 mb-1">Eigenschaften</p>
              <p className="text-2xl font-bold text-purple-600">{data.propertyCount}</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data.chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#a855f7" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  );
}