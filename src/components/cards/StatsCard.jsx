import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowDown } from 'lucide-react';

export default function StatsCard({ 
  title, 
  value, 
  unit = '',
  trend,
  trendLabel,
  icon: Icon,
  color = 'purple'
}) {
  const trendPositive = trend > 0;
  const colorMap = {
    purple: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20',
    blue: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
    green: 'text-green-600 bg-green-50 dark:bg-green-900/20',
    orange: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
    >
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {title}
          </CardTitle>
          {Icon && (
            <div className={`p-2 rounded-lg ${colorMap[color]}`}>
              <Icon className="w-4 h-4" />
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-2xl font-bold text-gray-900 dark:text-white"
            >
              {value}{unit}
            </motion.div>
            {trend !== undefined && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex items-center gap-1 text-xs font-semibold ${
                  trendPositive ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {trendPositive ? (
                  <ArrowUp className="w-3 h-3" />
                ) : (
                  <ArrowDown className="w-3 h-3" />
                )}
                {Math.abs(trend)}%
              </motion.div>
            )}
          </div>
          {trendLabel && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {trendLabel}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}