import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const PRESETS = [
  { label: '7D', value: 7, period: 'days' },
  { label: '30D', value: 30, period: 'days' },
  { label: '3M', value: 3, period: 'months' },
  { label: '6M', value: 6, period: 'months' },
  { label: '1Y', value: 1, period: 'years' },
  { label: 'YTD', value: 'ytd', period: 'custom' }
];

export default function TimeRangeSelector({ onRangeChange, defaultRange = '30D' }) {
  const [selectedRange, setSelectedRange] = useState(defaultRange);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const handleRangeSelect = (preset) => {
    setSelectedRange(preset.label);
    if (onRangeChange) {
      onRangeChange({
        type: preset.period,
        value: preset.value,
        label: preset.label
      });
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
        {PRESETS.map((preset) => (
          <motion.button
            key={preset.label}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleRangeSelect(preset)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
              selectedRange === preset.label
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {preset.label}
          </motion.button>
        ))}
      </div>

      {/* Custom Date Picker */}
      <div className="flex items-center gap-2">
        <input
          type="date"
          value={customStart}
          onChange={(e) => setCustomStart(e.target.value)}
          className="px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
        />
        <span className="text-gray-500">→</span>
        <input
          type="date"
          value={customEnd}
          onChange={(e) => setCustomEnd(e.target.value)}
          className="px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            if (customStart && customEnd) {
              onRangeChange?.({ type: 'custom', start: customStart, end: customEnd });
              setSelectedRange('Custom');
            }
          }}
          className="gap-1"
        >
          <Calendar className="w-3 h-3" />
          Apply
        </Button>
      </div>
    </div>
  );
}