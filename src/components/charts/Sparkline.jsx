import React from 'react';
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from 'framer-motion';

export default function Sparkline({ 
  data, 
  value, 
  trend = 'up',
  trendPercent = 0,
  label = '',
  color = '#a855f7'
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-1"
    >
      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </div>
          {label && <div className="text-xs text-gray-500">{label}</div>}
        </div>
        <div className={`text-xs font-semibold ${trend === 'up' ? 'text-red-500' : 'text-green-500'}`}>
          {trend === 'up' ? '↑' : '↓'} {trendPercent}%
        </div>
      </div>

      <ResponsiveContainer width="100%" height={40}>
        <LineChart data={data}>
          <Tooltip
            contentStyle={{
              backgroundColor: 'transparent',
              border: 'none'
            }}
            cursor={false}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );
}