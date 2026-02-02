import React from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, AlertCircle, XCircle } from 'lucide-react';

const statusConfig = {
  success: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-900 dark:text-green-200', icon: Check },
  pending: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-900 dark:text-yellow-200', icon: Clock },
  warning: { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-900 dark:text-orange-200', icon: AlertCircle },
  error: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-900 dark:text-red-200', icon: XCircle },
  info: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-900 dark:text-blue-200', icon: null }
};

export default function StatusBadge({ 
  status = 'info', 
  label, 
  animate = true,
  size = 'md'
}) {
  const config = statusConfig[status] || statusConfig.info;
  const Icon = config.icon;
  const sizeClass = size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm';

  const content = (
    <div className={`${config.bg} ${config.text} rounded-full font-medium flex items-center gap-2 w-fit ${sizeClass}`}>
      {Icon && <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />}
      {label}
    </div>
  );

  if (!animate) return content;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      {content}
    </motion.div>
  );
}