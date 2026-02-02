import React from 'react';
import { motion } from 'framer-motion';

const skeletonVariants = {
  animate: {
    backgroundPosition: ['200% 0%', '-200% 0%'],
    transition: { duration: 2, repeat: Infinity }
  }
};

export function SkeletonCard({ count = 1, className = '' }) {
  return (
    <div className={className}>
      {[...Array(count)].map((_, i) => (
        <motion.div
          key={i}
          variants={skeletonVariants}
          animate="animate"
          className="mb-4 last:mb-0 p-4 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded-lg h-24"
          style={{ backgroundSize: '200% 100%' }}
        />
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="space-y-2">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex gap-2">
          {[...Array(cols)].map((_, j) => (
            <motion.div
              key={j}
              variants={skeletonVariants}
              animate="animate"
              className="flex-1 h-12 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded"
              style={{ backgroundSize: '200% 100%' }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonChart() {
  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={i}
            variants={skeletonVariants}
            animate="animate"
            className="flex-1 h-32 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded"
            style={{ backgroundSize: '200% 100%' }}
          />
        ))}
      </div>
      <motion.div
        variants={skeletonVariants}
        animate="animate"
        className="h-48 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded"
        style={{ backgroundSize: '200% 100%' }}
      />
    </div>
  );
}

export function SkeletonList({ items = 5 }) {
  return (
    <div className="space-y-3">
      {[...Array(items)].map((_, i) => (
        <div key={i} className="flex gap-3">
          <motion.div
            variants={skeletonVariants}
            animate="animate"
            className="w-12 h-12 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded-full"
            style={{ backgroundSize: '200% 100%' }}
          />
          <div className="flex-1 space-y-2">
            <motion.div
              variants={skeletonVariants}
              animate="animate"
              className="h-4 w-3/4 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded"
              style={{ backgroundSize: '200% 100%' }}
            />
            <motion.div
              variants={skeletonVariants}
              animate="animate"
              className="h-3 w-1/2 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded"
              style={{ backgroundSize: '200% 100%' }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}