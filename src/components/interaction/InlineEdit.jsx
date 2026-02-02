import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Check, X, Edit3 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function InlineEdit({ 
  value, 
  onSave, 
  onCancel,
  type = 'text',
  placeholder = 'Bearbeiten...',
  readOnly = false
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = async () => {
    await onSave?.(editValue);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(value);
    setIsEditing(false);
    onCancel?.();
  };

  if (readOnly) {
    return <span className="text-gray-700 dark:text-gray-300">{value}</span>;
  }

  return (
    <motion.div className="flex items-center gap-2">
      {isEditing ? (
        <>
          <Input
            ref={inputRef}
            type={type}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            placeholder={placeholder}
            className="flex-1 text-sm"
          />
          <Button
            size="sm"
            onClick={handleSave}
            className="bg-green-600 hover:bg-green-700 gap-1"
          >
            <Check className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleCancel}
            className="gap-1"
          >
            <X className="w-3 h-3" />
          </Button>
        </>
      ) : (
        <>
          <span className="text-gray-700 dark:text-gray-300 flex-1">{value}</span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsEditing(true)}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Edit3 className="w-3 h-3" />
          </Button>
        </>
      )}
    </motion.div>
  );
}