import React from 'react';
import { GripVertical, X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function WidgetContainer({ 
  children, 
  title, 
  dragHandleProps, 
  isDragging,
  editMode,
  onRemove
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-white rounded-xl border border-gray-200 overflow-hidden transition-shadow ${
        isDragging ? 'shadow-2xl ring-2 ring-indigo-400' : 'shadow-sm hover:shadow-md'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
        <div className="flex items-center gap-2">
          {editMode && (
            <div {...dragHandleProps} className="cursor-grab active:cursor-grabbing">
              <GripVertical className="w-5 h-5 text-gray-400" />
            </div>
          )}
          <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
        </div>
        {editMode && (
          <button
            onClick={onRemove}
            className="p-1 hover:bg-gray-200 rounded transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {children}
      </div>
    </motion.div>
  );
}