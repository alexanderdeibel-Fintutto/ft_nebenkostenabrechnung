import React from 'react';
import { AlertCircle } from 'lucide-react';

export default function AnomaliesAlert() {
  return (
    <div className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
      <div className="text-sm">
        <div className="font-medium text-red-900 dark:text-red-100">Heizkosten +45%</div>
        <div className="text-xs text-red-700 dark:text-red-300">Verglichen mit Vorjahr</div>
      </div>
    </div>
  );
}