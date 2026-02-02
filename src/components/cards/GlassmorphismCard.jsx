import React from 'react';
import { motion } from 'framer-motion';

export default function GlassmorphismCard({ children, className = '', interactive = true }) {
  return (
    <motion.div
      whileHover={interactive ? { y: -4, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' } : {}}
      className={`backdrop-blur-md bg-white/80 dark:bg-gray-900/80 border border-white/20 dark:border-gray-800/50 rounded-2xl p-6 shadow-xl transition-all ${className}`}
    >
      {children}
    </motion.div>
  );
}