import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader, CheckCircle, AlertCircle } from 'lucide-react';

export default function RequestStatusManager({ requests = {} }) {
  const activeRequests = Object.entries(requests).filter(
    ([, req]) => req.status !== 'idle'
  );

  return (
    <AnimatePresence>
      <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
        {activeRequests.map(([id, request]) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700"
          >
            {request.status === 'pending' && (
              <>
                <Loader className="w-4 h-4 animate-spin text-blue-500" />
                <span className="text-sm text-gray-700 dark:text-gray-300">{request.label || 'Wird verarbeitet...'}</span>
              </>
            )}
            {request.status === 'success' && (
              <>
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-700 dark:text-gray-300">{request.label || 'Erfolgreich'}</span>
              </>
            )}
            {request.status === 'error' && (
              <>
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-sm text-gray-700 dark:text-gray-300">{request.error || 'Fehler'}</span>
              </>
            )}
          </motion.div>
        ))}
      </div>
    </AnimatePresence>
  );
}