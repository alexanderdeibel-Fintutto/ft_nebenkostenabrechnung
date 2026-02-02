import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, TrendingUp, Users } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ConversionAnalytics from '../components/dashboard/ConversionAnalytics';

const mockChartData = [
  { date: '2026-01-18', users: 234, calculations: 456 },
  { date: '2026-01-19', users: 345, calculations: 567 },
  { date: '2026-01-20', users: 456, calculations: 789 },
  { date: '2026-01-21', users: 567, calculations: 890 },
  { date: '2026-01-22', users: 678, calculations: 912 },
  { date: '2026-01-23', users: 789, calculations: 1034 },
  { date: '2026-01-24', users: 856, calculations: 1234 }
];

export default function AnalyticsPage() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  if (!user) {
    return <div className="text-center py-12">🔒 Bitte melde dich an</div>;
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">📊 Analytics Dashboard</h1>
          <Button className="bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {[
            { icon: '📈', label: 'Gesamt Berechnungen', value: '1,234' },
            { icon: '👥', label: 'Aktive Nutzer', value: '856' },
            { icon: '💰', label: 'Revenue (30d)', value: '€4,890' }
          ].map((metric, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
              <Card className="glass">
                <CardContent className="p-6">
                  <p className="text-sm text-gray-600 mb-2">{metric.icon} {metric.label}</p>
                  <p className="text-3xl font-bold text-indigo-600">{metric.value}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Usage Chart */}
        <Card className="glass mb-8">
          <CardContent className="p-6">
            <h3 className="font-bold text-gray-900 mb-4">📊 Nutzung (7 Tage)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mockChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="calculations" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Conversion Analytics */}
        <ConversionAnalytics />
      </div>
    </motion.div>
  );
}