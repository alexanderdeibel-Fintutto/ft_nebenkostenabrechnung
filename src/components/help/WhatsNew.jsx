import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

const UPDATES = [
  {
    id: 'update_2026_01',
    date: '2026-01-20',
    version: '2.5.0',
    title: 'Personalisiertes Onboarding',
    description: 'Die App passt sich jetzt an deinen Nutzertyp an - vom Erstinvestor bis zum Profi!',
    features: [
      'Nutzertyp-Auswahl beim ersten Login',
      'Personalisierte Tour durch die App',
      'Angepasste Dashboard-Ansichten',
      'Kontextbezogene Hilfe-Tipps'
    ],
    image: '🎯',
    isNew: true
  },
  {
    id: 'update_2025_12',
    date: '2025-12-15',
    version: '2.4.0',
    title: 'PDF-Automatisierung',
    description: 'Lass deine Reports automatisch generieren und versenden!',
    features: [
      'Zeitgesteuerte PDF-Generierung',
      'Ereignis-basierte Automatisierung',
      'Individuelles PDF-Design',
      'Automatischer E-Mail-Versand'
    ],
    image: '🤖',
    isNew: false
  },
  {
    id: 'update_2025_11',
    date: '2025-11-10',
    version: '2.3.0',
    title: 'Smart Alerts & Watchlist',
    description: 'Behalte interessante Immobilien im Blick!',
    features: [
      'Watchlist für Immobilien',
      'Automatische Benachrichtigungen',
      'Ziel-Rendite Alerts',
      'Marktdaten-Integration'
    ],
    image: '👀',
    isNew: false
  }
];

export default function WhatsNew() {
  const [open, setOpen] = useState(false);
  const [hasNewUpdates, setHasNewUpdates] = useState(false);

  useEffect(() => {
    const lastSeen = localStorage.getItem('last_seen_update');
    const latestUpdate = UPDATES[0];
    
    if (!lastSeen || lastSeen < latestUpdate.date) {
      setHasNewUpdates(true);
    }
  }, []);

  const handleOpen = () => {
    setOpen(true);
    setHasNewUpdates(false);
    localStorage.setItem('last_seen_update', UPDATES[0].date);
  };

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={handleOpen}
        className="relative flex items-center gap-2 px-3 py-1.5 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg hover:bg-white transition-all text-sm text-gray-600"
      >
        <Sparkles className="w-4 h-4" />
        <span className="hidden md:inline">Was ist neu?</span>
        {hasNewUpdates && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
        )}
      </button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl max-h-[80vh] z-50"
            >
              <div className="glass rounded-2xl shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white p-6 relative">
                  <button
                    onClick={() => setOpen(false)}
                    className="absolute top-4 right-4 hover:bg-white/20 rounded p-1 transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <div className="flex items-center gap-3 mb-2">
                    <Sparkles className="w-6 h-6" />
                    <h2 className="text-2xl font-bold">Was ist neu?</h2>
                  </div>
                  <p className="text-white/90">
                    Die neuesten Features und Verbesserungen
                  </p>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6 overflow-y-auto max-h-[60vh]">
                  {UPDATES.map((update, idx) => (
                    <motion.div
                      key={update.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow"
                    >
                      <div className="flex items-start gap-4">
                        <div className="text-5xl">{update.image}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {update.isNew && (
                              <span className="px-2 py-1 bg-red-100 text-red-600 text-xs font-semibold rounded">
                                NEU
                              </span>
                            )}
                            <span className="text-xs text-gray-500">
                              {new Date(update.date).toLocaleDateString('de-DE')} • Version {update.version}
                            </span>
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-900 mb-2">
                            {update.title}
                          </h3>
                          
                          <p className="text-gray-600 mb-4">
                            {update.description}
                          </p>

                          <ul className="space-y-2">
                            {update.features.map((feature, featureIdx) => (
                              <li key={featureIdx} className="flex items-start gap-2 text-sm text-gray-700">
                                <span className="text-indigo-500 mt-0.5">✓</span>
                                <span>{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Footer */}
                <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    Weitere Updates folgen bald!
                  </span>
                  <Button
                    onClick={() => setOpen(false)}
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    Verstanden
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}