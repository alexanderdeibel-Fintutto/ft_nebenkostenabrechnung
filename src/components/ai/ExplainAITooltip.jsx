import React, { useState } from 'react';
import { HelpCircle, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';

export default function ExplainAITooltip({ explanation, reasoning = [] }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            title="KI-Erklärung"
          >
            <HelpCircle className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </motion.button>
        </TooltipTrigger>
        <TooltipContent className="max-w-sm">
          <div className="space-y-3">
            <div>
              <div className="font-medium flex items-center gap-2 mb-1">
                <Lightbulb className="w-4 h-4" />
                Warum das?
              </div>
              <p className="text-xs text-gray-200">{explanation}</p>
            </div>

            {reasoning.length > 0 && (
              <div>
                <div className="text-xs font-medium mb-1">Begründung:</div>
                <ul className="text-xs text-gray-300 space-y-1">
                  {reasoning.map((reason, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-gray-500">•</span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}