import React from 'react';
import { motion } from 'framer-motion';

export default function ProgressBar({ 
  value = 0, 
  max = 100,
  label,
  showLabel = true,
  size = 'md',
  color = 'purple',
  animated = true
}) {
  const percentage = (value / max) * 100;
  const sizeMap = { sm: 'h-1', md: 'h-2', lg: 'h-3' };
  const colorMap = {
    purple: 'bg-purple-600',
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    orange: 'bg-orange-600'
  };

  return (
    <div className="space-y-2">
      {showLabel && label && (
        <div className="flex justify-between text-sm font-medium">
          <span>{label}</span>
          <span className="text-gray-500">{Math.round(percentage)}%</span>
        </div>
      )}

      <div className={`w-full ${sizeMap[size]} bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden`}>
        <motion.div
          initial={false}
          animate={{ width: `${percentage}%` }}
          transition={animated ? { duration: 0.5, ease: 'easeInOut' } : { duration: 0 }}
          className={`h-full ${colorMap[color]} rounded-full`}
        />
      </div>
    </div>
  );
}