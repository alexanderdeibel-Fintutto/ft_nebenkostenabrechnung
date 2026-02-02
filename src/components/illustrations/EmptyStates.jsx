import React from 'react';
import { motion } from 'framer-motion';

export function EmptySearchIllustration() {
  return (
    <motion.svg
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-32 h-32 text-gray-300 dark:text-gray-600 mx-auto mb-4"
      viewBox="0 0 100 100"
    >
      <circle cx="45" cy="35" r="20" stroke="currentColor" strokeWidth="2" fill="none" />
      <line x1="60" y1="50" x2="75" y2="65" stroke="currentColor" strokeWidth="2" />
    </motion.svg>
  );
}

export function EmptyStateIllustration() {
  return (
    <motion.svg
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-40 h-40 text-gray-300 dark:text-gray-600 mx-auto mb-4"
      viewBox="0 0 200 200"
    >
      <rect x="30" y="30" width="140" height="140" rx="10" stroke="currentColor" strokeWidth="2" fill="none" />
      <line x1="50" y1="60" x2="150" y2="60" stroke="currentColor" strokeWidth="2" />
      <line x1="50" y1="80" x2="150" y2="80" stroke="currentColor" strokeWidth="2" />
      <line x1="50" y1="100" x2="120" y2="100" stroke="currentColor" strokeWidth="2" />
    </motion.svg>
  );
}

export function ErrorIllustration() {
  return (
    <motion.svg
      initial={{ opacity: 0, rotate: -10 }}
      animate={{ opacity: 1, rotate: 0 }}
      className="w-40 h-40 text-red-300 dark:text-red-600 mx-auto mb-4"
      viewBox="0 0 200 200"
    >
      <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="3" fill="none" />
      <line x1="70" y1="70" x2="130" y2="130" stroke="currentColor" strokeWidth="4" />
      <line x1="130" y1="70" x2="70" y2="130" stroke="currentColor" strokeWidth="4" />
    </motion.svg>
  );
}

export function LoadingIllustration() {
  return (
    <motion.svg
      animate={{ rotate: 360 }}
      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      className="w-40 h-40 text-purple-500 mx-auto"
      viewBox="0 0 100 100"
    >
      <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.3" />
      <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="2" fill="none" 
              strokeDasharray="60 240" strokeLinecap="round" />
    </motion.svg>
  );
}

export function SuccessIllustration() {
  return (
    <motion.svg
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      className="w-40 h-40 text-green-500 mx-auto"
      viewBox="0 0 100 100"
    >
      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M 35 50 L 45 60 L 65 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}