import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function AIAvatar({ size = 'md', animated = true }) {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20'
  };

  const bgGradient = 'bg-gradient-to-br from-purple-600 via-purple-500 to-orange-500';

  return (
    <motion.div
      animate={animated ? {
        boxShadow: [
          '0 0 20px rgba(168, 85, 247, 0)',
          '0 0 30px rgba(168, 85, 247, 0.5)',
          '0 0 20px rgba(168, 85, 247, 0)'
        ]
      } : {}}
      transition={{ duration: 3, repeat: Infinity }}
      className={`${sizeMap[size]} ${bgGradient} rounded-full flex items-center justify-center text-white shadow-lg`}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      >
        <Sparkles className={size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-6 h-6' : 'w-8 h-8'} />
      </motion.div>
    </motion.div>
  );
}