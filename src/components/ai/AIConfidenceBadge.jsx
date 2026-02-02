import React from 'react';
import { motion } from 'framer-motion';
import { Info, Zap } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';

export default function AIConfidenceBadge({ confidence = 0.85, label = 'KI-Vorschlag' }) {
  const getColor = () => {
    if (confidence >= 0.9) return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
    if (confidence >= 0.7) return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
    if (confidence >= 0.5) return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
    return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300';
  };

  const getConfidenceText = () => {
    const percent = Math.round(confidence * 100);
    if (percent >= 90) return 'Sehr sicher';
    if (percent >= 70) return 'Sicher';
    if (percent >= 50) return 'Wahrscheinlich';
    return 'Weniger sicher';
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getColor()}`}
          >
            <Zap className="w-3 h-3" />
            <span>{label}</span>
            <span className="font-bold">{Math.round(confidence * 100)}%</span>
          </motion.div>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <div className="space-y-1">
            <div className="font-medium">{getConfidenceText()}</div>
            <div className="text-xs opacity-90">Konfidenzwert basierend auf KI-Analyse</div>
            <div className="w-32 h-1.5 bg-white/20 rounded-full mt-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${confidence * 100}%` }}
                transition={{ duration: 0.8 }}
                className="h-full bg-green-400"
              />
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}