import React, { useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle, RotateCw, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ErrorRecoveryUI({ 
  error, 
  onRetry, 
  onDismiss,
  suggestions = []
}) {
  const [showDetails, setShowDetails] = useState(false);

  if (!error) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
    >
      <Alert variant="destructive" className="border-red-300 dark:border-red-800">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Fehler aufgetreten</AlertTitle>
        <AlertDescription className="mt-2">
          <div className="space-y-3">
            <div className="text-sm">{error.message}</div>

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <div className="text-xs">
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline"
                >
                  <ChevronDown className={`w-3 h-3 transition-transform ${showDetails ? 'rotate-180' : ''}`} />
                  Lösungsvorschläge
                </button>
                {showDetails && (
                  <ul className="mt-2 space-y-1 ml-4 list-disc">
                    {suggestions.map((s, idx) => (
                      <li key={idx} className="text-red-600 dark:text-red-400">{s}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 mt-3">
              <Button
                size="sm"
                onClick={onRetry}
                className="bg-red-600 hover:bg-red-700 gap-2"
              >
                <RotateCw className="w-3 h-3" />
                Erneut versuchen
              </Button>
              {onDismiss && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onDismiss}
                >
                  Schließen
                </Button>
              )}
            </div>
          </div>
        </AlertDescription>
      </Alert>
    </motion.div>
  );
}