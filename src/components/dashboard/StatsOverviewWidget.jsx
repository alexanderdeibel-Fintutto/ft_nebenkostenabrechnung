import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, FileText, Eye, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StatsOverviewWidget({ scenarios = [], watchlist = [] }) {
  const totalCalculations = scenarios.length;
  const avgRendite = scenarios.length > 0
    ? scenarios.reduce((sum, s) => sum + (s.results?.nettoRendite || 0), 0) / scenarios.length
    : 0;
  const totalInvestment = scenarios.reduce((sum, s) => sum + (s.results?.gesamtinvestition || 0), 0);

  const stats = [
    {
      icon: FileText,
      label: 'Berechnungen',
      value: totalCalculations,
      color: 'from-blue-500 to-cyan-600'
    },
    {
      icon: TrendingUp,
      label: 'Ø Rendite',
      value: `${avgRendite.toFixed(1)}%`,
      color: 'from-green-500 to-emerald-600'
    },
    {
      icon: Eye,
      label: 'Watchlist',
      value: watchlist.length,
      color: 'from-purple-500 to-pink-600'
    },
    {
      icon: DollarSign,
      label: 'Gesamt Investment',
      value: new Intl.NumberFormat('de-DE', { 
        notation: 'compact',
        maximumFractionDigits: 0
      }).format(totalInvestment),
      color: 'from-orange-500 to-red-600'
    }
  ];

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}