import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

export default function AutoSaveIndicator({ status = 'idle', lastSavedTime = null }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (status !== 'idle') {
      setVisible(true);
      const timer = setTimeout(() => {
        if (status === 'saved') {
          setVisible(false);
        }
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const getIcon = () => {
    switch (status) {
      case 'saving': return <Clock className="w-4 h-4 animate-spin" />;
      case 'saved': return <CheckCircle className="w-4 h-4" />;
      case 'error': return <AlertCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  const getColor = () => {
    switch (status) {
      case 'saving': return 'text-blue-500';
      case 'saved': return 'text-green-500';
      case 'error': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getText = () => {
    switch (status) {
      case 'saving': return 'Wird gespeichert...';
      case 'saved': return lastSavedTime ? `Gespeichert um ${lastSavedTime}` : 'Gespeichert';
      case 'error': return 'Fehler beim Speichern';
      default: return '';
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={`flex items-center gap-2 text-sm ${getColor()}`}
        >
          {getIcon()}
          <span>{getText()}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}