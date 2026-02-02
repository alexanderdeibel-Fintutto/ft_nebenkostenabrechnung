import React from 'react';
import { motion } from 'framer-motion';

export function SpinnerBasic({ size = 'md', color = 'purple' }) {
  const sizeMap = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  const colorMap = { purple: 'text-purple-600', blue: 'text-blue-600', green: 'text-green-600' };

  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className={`${sizeMap[size]} ${colorMap[color]} border-2 border-transparent border-t-current rounded-full`}
    />
  );
}

export function SpinnerDots({ size = 'md' }) {
  const sizeMap = { sm: 'w-6 h-6', md: 'w-10 h-10', lg: 'w-14 h-14' };
  const dotSize = { sm: 'w-1.5 h-1.5', md: 'w-2 h-2', lg: 'w-3 h-3' };

  return (
    <motion.div className={`${sizeMap[size]} flex gap-1 items-center justify-center`}>
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
          className={`${dotSize[size]} bg-gradient-to-r from-purple-600 to-orange-500 rounded-full`}
        />
      ))}
    </motion.div>
  );
}

export function SpinnerPulse({ size = 'md' }) {
  const sizeMap = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };

  return (
    <motion.div
      animate={{ scale: [1, 1.2, 1], opacity: [1, 0.5, 1] }}
      transition={{ duration: 1.5, repeat: Infinity }}
      className={`${sizeMap[size]} bg-gradient-to-r from-purple-600 to-orange-500 rounded-full`}
    />
  );
}

export function SpinnerWave({ size = 'md' }) {
  const sizeMap = { sm: 'w-8 h-6', md: 'w-12 h-8', lg: 'w-16 h-10' };

  return (
    <motion.div className={`${sizeMap[size]} flex gap-1 items-center`}>
      {[0, 1, 2, 3, 4].map(i => (
        <motion.div
          key={i}
          animate={{ scaleY: [0.5, 1, 0.5] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1 }}
          className="w-full h-full bg-purple-600 rounded-full"
        />
      ))}
    </motion.div>
  );
}

export function SpinnerRing({ size = 'md' }) {
  const sizeMap = { sm: 'w-6 h-6', md: 'w-10 h-10', lg: 'w-14 h-14' };

  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
      className={`${sizeMap[size]} border-3 border-gray-300 dark:border-gray-600 border-t-purple-600 rounded-full`}
    />
  );
}