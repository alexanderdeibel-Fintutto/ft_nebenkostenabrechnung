import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function TrendIndicator({ trend, size = 'md', showLabel = false }) {
  const configs = {
    up: {
      icon: TrendingUp,
      color: 'text-green-600',
      bg: 'bg-green-100',
      label: 'Steigend'
    },
    down: {
      icon: TrendingDown,
      color: 'text-red-600',
      bg: 'bg-red-100',
      label: 'Fallend'
    },
    neutral: {
      icon: Minus,
      color: 'text-gray-600',
      bg: 'bg-gray-100',
      label: 'Stabil'
    }
  };

  const config = configs[trend] || configs.neutral;
  const Icon = config.icon;
  
  const sizeClasses = {
    sm: 'w-5 h-5 p-1',
    md: 'w-8 h-8 p-1.5',
    lg: 'w-10 h-10 p-2'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <div className="flex items-center gap-1">
      <div className={`${config.bg} ${sizeClasses[size]} rounded-full flex items-center justify-center`}>
        <Icon className={`${config.color} ${iconSizes[size]}`} />
      </div>
      {showLabel && (
        <span className={`text-sm font-medium ${config.color}`}>
          {config.label}
        </span>
      )}
    </div>
  );
}