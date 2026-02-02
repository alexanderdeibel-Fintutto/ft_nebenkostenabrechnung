import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Command } from 'lucide-react';

const SHORTCUTS = [
  { keys: ['Cmd', 'K'], description: 'Globale Suche öffnen' },
  { keys: ['Cmd', 'Shift', 'S'], description: 'Speichern' },
  { keys: ['Cmd', 'Z'], description: 'Rückgängig' },
  { keys: ['Cmd', 'Shift', 'Z'], description: 'Wiederherstellen' },
  { keys: ['Esc'], description: 'Dialog schließen' },
  { keys: ['Tab'], description: 'Nächstes Element' },
  { keys: ['Shift', 'Tab'], description: 'Vorheriges Element' },
  { keys: ['Enter'], description: 'Formulär absenden' },
  { keys: ['/', '?'], description: 'Shortcuts anzeigen' }
];

export default function KeyboardShortcutsModal({ open = false, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Command className="w-5 h-5" />
            Tastenkombinationen
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          {SHORTCUTS.map((shortcut, idx) => (
            <div key={idx} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
              <span className="text-sm text-gray-700 dark:text-gray-300">{shortcut.description}</span>
              <div className="flex gap-1">
                {shortcut.keys.map((key, kidx) => (
                  <span key={kidx}>
                    {kidx > 0 && <span className="text-xs text-gray-500 mx-0.5">+</span>}
                    <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-xs rounded font-mono">
                      {key}
                    </kbd>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}