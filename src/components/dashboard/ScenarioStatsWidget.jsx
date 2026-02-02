import React from 'react';
import { TrendingUp, TrendingDown, Minus, Building2, DollarSign, PieChart } from 'lucide-react';
import TrendIndicator from './TrendIndicator';

export default function ScenarioStatsWidget({ stats, loading }) {
  if (loading) {
    return <div className="animate-pulse space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-20 bg-gray-100 rounded-lg" />
      ))}
    </div>;
  }

  const metrics = [
    {
      label: 'Szenarien gesamt',
      value: stats.total,
      icon: Building2,
      color: 'blue',
      trend: null
    },
    {
      label: 'Ø Brutto-Rendite',
      value: `${stats.avgBruttoRendite.toFixed(2)}%`,
      icon: TrendingUp,
      color: 'green',
      trend: stats.recentTrend
    },
    {
      label: 'Ø Netto-Rendite',
      value: `${stats.avgNettoRendite.toFixed(2)}%`,
      icon: PieChart,
      color: stats.avgNettoRendite > 3 ? 'green' : stats.avgNettoRendite > 2 ? 'yellow' : 'red',
      trend: stats.recentTrend
    },
    {
      label: 'Gesamtinvestition',
      value: new Intl.NumberFormat('de-DE', { 
        style: 'currency', 
        currency: 'EUR',
        maximumFractionDigits: 0
      }).format(stats.totalInvestment),
      icon: DollarSign,
      color: 'purple',
      trend: null
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {metrics.map((metric, index) => {
        const Icon = metric.icon;
        const colorClasses = {
          blue: 'bg-blue-100 text-blue-600',
          green: 'bg-green-100 text-green-600',
          yellow: 'bg-yellow-100 text-yellow-600',
          red: 'bg-red-100 text-red-600',
          purple: 'bg-purple-100 text-purple-600'
        };

        return (
          <div key={index} className="bg-gradient-to-br from-gray-50 to-white p-4 rounded-lg border border-gray-100">
            <div className="flex items-start justify-between mb-2">
              <div className={`w-10 h-10 rounded-lg ${colorClasses[metric.color]} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
              {metric.trend && <TrendIndicator trend={metric.trend} size="sm" />}
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">{metric.value}</p>
            <p className="text-xs text-gray-600">{metric.label}</p>
          </div>
        );
      })}
    </div>
  );
}