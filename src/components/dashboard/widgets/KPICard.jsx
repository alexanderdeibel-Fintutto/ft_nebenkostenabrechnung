import React from 'react';
import AnimatedCounter from '@/components/animations/AnimatedCounter';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function KPICard({ title, value, currency = false, trend = null, trendPercentage = 0 }) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</div>
      <div className="flex items-end justify-between">
        <AnimatedCounter
          value={value}
          prefix={currency ? '€ ' : ''}
          duration={1.5}
        />
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-semibold ${trend === 'up' ? 'text-red-500' : 'text-green-500'}`}>
            {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {trendPercentage}%
          </div>
        )}
      </div>
    </div>
  );
}