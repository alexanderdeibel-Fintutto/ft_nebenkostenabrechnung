import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info
};

const colors = {
  success: 'bg-green-50 text-green-900 border-green-200 dark:bg-green-900/20 dark:border-green-800',
  error: 'bg-red-50 text-red-900 border-red-200 dark:bg-red-900/20 dark:border-red-800',
  warning: 'bg-yellow-50 text-yellow-900 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800',
  info: 'bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
};

export default function Toast({ 
  id, 
  type = 'info', 
  title, 
  message, 
  duration = 5000,
  onClose,
  action
}) {
  const Icon = icons[type];

  useEffect(() => {
    if (duration) {
      const timer = setTimeout(() => onClose?.(id), duration);
      return () => clearTimeout(timer);
    }
  }, [duration, id, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, x: 0 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20, x: 100 }}
      className={`rounded-lg border p-4 shadow-lg ${colors[type]}`}
    >
      <div className="flex items-start gap-3">
        <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          {title && <div className="font-semibold text-sm">{title}</div>}
          {message && <div className="text-sm mt-1 opacity-90">{message}</div>}
        </div>
        <div className="flex items-center gap-2">
          {action && (
            <button
              onClick={() => {
                action.onClick?.();
                onClose?.(id);
              }}
              className="text-xs font-semibold hover:opacity-70 transition-opacity"
            >
              {action.label}
            </button>
          )}
          <button
            onClick={() => onClose?.(id)}
            className="opacity-50 hover:opacity-100 transition-opacity"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function ToastContainer({ toasts = [], onClose }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-md">
      <AnimatePresence>
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            {...toast}
            onClose={onClose}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}