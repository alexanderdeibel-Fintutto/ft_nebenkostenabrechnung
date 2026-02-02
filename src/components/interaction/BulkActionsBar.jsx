import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Copy, Archive, Send, MoreHorizontal } from 'lucide-react';

export default function BulkActionsBar({ 
  selectedCount = 0, 
  onDelete,
  onDuplicate,
  onArchive,
  onSend,
  onCustomAction
}) {
  const [showMore, setShowMore] = useState(false);

  if (selectedCount === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-40 bg-white dark:bg-gray-900 rounded-full shadow-2xl border border-gray-200 dark:border-gray-800 p-2 flex items-center gap-1"
      >
        <div className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
          {selectedCount} ausgewählt
        </div>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-700" />

        <Button
          size="sm"
          variant="ghost"
          onClick={onDuplicate}
          className="gap-2"
          title="Kopieren"
        >
          <Copy className="w-4 h-4" />
          Kopieren
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={onArchive}
          className="gap-2"
          title="Archivieren"
        >
          <Archive className="w-4 h-4" />
          Archiv
        </Button>

        {onSend && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onSend}
            className="gap-2"
            title="Senden"
          >
            <Send className="w-4 h-4" />
            Senden
          </Button>
        )}

        <Button
          size="sm"
          variant="ghost"
          onClick={onDelete}
          className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
          title="Löschen"
        >
          <Trash2 className="w-4 h-4" />
          Löschen
        </Button>

        {onCustomAction && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowMore(!showMore)}
            className="gap-2"
          >
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}