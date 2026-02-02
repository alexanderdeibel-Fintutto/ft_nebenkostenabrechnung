import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, X, BookOpen, Video, MessageCircle } from 'lucide-react';

const HELP_CONTENT = {
  'Tool': {
    title: 'Mietrendite-Rechner',
    tips: [
      'Nutze die Schnellberechnung für erste Ergebnisse',
      'Der Detail-Wizard führt dich Schritt für Schritt durch',
      'Speichere Berechnungen für späteren Vergleich',
      'Mit ⌘K kannst du schnell zwischen Funktionen wechseln'
    ],
    video: 'https://example.com/tutorial-rechner'
  },
  'PDFAutomation': {
    title: 'PDF-Automatisierung',
    tips: [
      'Erstelle zeitgesteuerte Reports (täglich, wöchentlich, monatlich)',
      'Oder lass PDFs bei Ereignissen generieren',
      'Alle Design-Einstellungen werden übernommen',
      'PDFs werden automatisch per E-Mail versendet'
    ]
  },
  'Watchlist': {
    title: 'Immobilien-Watchlist',
    tips: [
      'Füge interessante Immobilien zur Watchlist hinzu',
      'Setze Ziel-Renditen für automatische Alerts',
      'Verknüpfe Immobilien mit gespeicherten Berechnungen',
      'Nutze Tags zur besseren Organisation'
    ]
  },
  'ComparisonMode': {
    title: 'Vergleichsmodus',
    tips: [
      'Vergleiche bis zu 4 Immobilien gleichzeitig',
      'Alle Kennzahlen werden nebeneinander angezeigt',
      'Exportiere Vergleiche als PDF',
      'Speichere Vergleiche für später'
    ]
  }
};

export default function ContextualHelp({ context = 'Tool' }) {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);

  const help = HELP_CONTENT[context] || HELP_CONTENT['Tool'];

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg flex items-center justify-center z-40"
      >
        <HelpCircle className="w-6 h-6" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            className="fixed top-20 right-6 w-96 glass rounded-xl shadow-2xl z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                <h3 className="font-semibold">{help.title}</h3>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="hover:bg-white/20 rounded p-1 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  💡 Schnelle Tipps
                </h4>
                <ul className="space-y-2">
                  {help.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="text-indigo-500 mt-0.5">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <button className="w-full flex items-center gap-3 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg transition text-left">
                  <Video className="w-5 h-5 text-indigo-600" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">Video-Tutorial ansehen</div>
                    <div className="text-xs text-gray-600">3 Min</div>
                  </div>
                </button>

                <button className="w-full flex items-center gap-3 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg transition text-left">
                  <MessageCircle className="w-5 h-5 text-indigo-600" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">Support kontaktieren</div>
                    <div className="text-xs text-gray-600">Wir helfen gerne</div>
                  </div>
                </button>
              </div>

              {/* Keyboard Shortcuts */}
              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">⌨️ Tastenkürzel</h4>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Schnellzugriff</span>
                    <kbd className="px-2 py-1 bg-gray-100 border rounded text-xs">⌘K</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Neue Berechnung</span>
                    <kbd className="px-2 py-1 bg-gray-100 border rounded text-xs">⌘N</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Hilfe</span>
                    <kbd className="px-2 py-1 bg-gray-100 border rounded text-xs">?</kbd>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}