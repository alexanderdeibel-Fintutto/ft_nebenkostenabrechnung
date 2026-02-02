import React from 'react';
import { motion } from 'framer-motion';

export default function Container({ 
  children, 
  size = 'md',
  className = '',
  noPadding = false
}) {
  const sizeMap = {
    sm: 'max-w-2xl',
    md: 'max-w-4xl',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    full: 'w-full'
  };

  const paddingClass = noPadding ? '' : 'px-4 sm:px-6 lg:px-8';

  return (
    <motion.div
      className={`mx-auto ${sizeMap[size]} ${paddingClass} ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {children}
    </motion.div>
  );
}