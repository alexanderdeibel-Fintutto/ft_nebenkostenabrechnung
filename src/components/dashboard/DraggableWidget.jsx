import React from 'react';
import { motion } from 'framer-motion';
import { GripHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DraggableWidget({ id, title, children, onRemove, isDragging }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className={`backdrop-blur-md bg-white/80 dark:bg-gray-900/80 border border-white/20 dark:border-gray-800/50 rounded-2xl p-4 shadow-xl transition-all ${
        isDragging ? 'shadow-2xl ring-2 ring-purple-500' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <GripHorizontal className="w-4 h-4 text-gray-400 cursor-grab active:cursor-grabbing" />
          <h3 className="font-semibold text-sm">{title}</h3>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onRemove(id)}
          className="h-6 w-6 p-0"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
      <div className="space-y-3">
        {children}
      </div>
    </motion.div>
  );
}