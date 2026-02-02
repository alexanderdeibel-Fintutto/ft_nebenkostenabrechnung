import React from 'react';
import { motion } from 'framer-motion';

export default function CalendarHeatmap({ data = {}, month = 'Januar', year = 2025 }) {
  const getDaysInMonth = (m, y) => new Date(y, m + 1, 0).getDate();
  const getFirstDay = (m, y) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(new Date(Date.parse(`${month} 1, ${year}`)).getMonth(), year);
  const firstDay = getFirstDay(new Date(Date.parse(`${month} 1, ${year}`)).getMonth(), year);

  const getColor = (value) => {
    if (!value) return 'bg-gray-100 dark:bg-gray-800';
    if (value >= 80) return 'bg-green-600';
    if (value >= 60) return 'bg-green-400';
    if (value >= 40) return 'bg-yellow-400';
    if (value >= 20) return 'bg-orange-400';
    return 'bg-red-400';
  };

  return (
    <div className="space-y-3">
      <div className="font-semibold text-sm text-gray-700 dark:text-gray-300">
        {month} {year}
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(day => (
          <div key={day} className="text-xs font-medium text-center text-gray-500">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar */}
      <div className="grid grid-cols-7 gap-1">
        {[...Array(firstDay)].map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {[...Array(daysInMonth)].map((_, i) => {
          const date = i + 1;
          const value = data[date] || 0;
          return (
            <motion.div
              key={date}
              whileHover={{ scale: 1.1 }}
              title={`${date}: ${value}%`}
              className={`w-full aspect-square rounded text-xs flex items-center justify-center font-medium text-white cursor-pointer transition-transform ${getColor(value)}`}
            >
              {date}
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-gray-600 dark:text-gray-400">Wenig</span>
        {[0, 20, 40, 60, 80].map(val => (
          <div
            key={val}
            className={`w-3 h-3 rounded ${getColor(val + 1)}`}
          />
        ))}
        <span className="text-gray-600 dark:text-gray-400">Viel</span>
      </div>
    </div>
  );
}