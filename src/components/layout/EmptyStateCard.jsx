import React from 'react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function EmptyStateCard({ 
  icon: Icon,
  title,
  description,
  action,
  actionLabel = 'Erstellen'
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-12 px-6 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700"
    >
      {Icon && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-4 p-3 rounded-lg bg-gray-100 dark:bg-gray-800"
        >
          <Icon className="w-8 h-8 text-gray-400" />
        </motion.div>
      )}

      {title && (
        <h3 className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </h3>
      )}

      {description && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 text-center max-w-sm">
          {description}
        </p>
      )}

      {action && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6"
        >
          <Button onClick={action}>
            {actionLabel}
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}