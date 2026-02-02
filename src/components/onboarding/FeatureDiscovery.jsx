import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FEATURES = [
  {
    id: 'command-palette',
    title: 'Schnellzugriff mit ⌘K',
    description: 'Drücke ⌘K (oder Strg+K) um überall schnell auf alle Funktionen zuzugreifen.',
    icon: '⚡',
    position: 'top-20 right-4'
  },
  {
    id: 'pdf-automation',
    title: 'PDF-Automatisierung',
    description: 'Lass PDFs automatisch generieren und per E-Mail versenden - täglich, wöchentlich oder bei bestimmten Ereignissen.',
    icon: '🤖',
    page: 'Tool'
  },
  {
    id: 'watchlist',
    title: 'Immobilien-Watchlist',
    description: 'Behalte interessante Immobilien im Blick und lass dich bei Änderungen benachrichtigen.',
    icon: '👀',
    page: 'Watchlist'
  },
  {
    id: 'comparison',
    title: 'Szenarien vergleichen',
    description: 'Vergleiche mehrere Immobilien oder Szenarien Seite an Seite.',
    icon: '⚖️',
    page: 'ComparisonMode'
  },
  {
    id: 'templates',
    title: 'Vorlagen nutzen',
    description: 'Spare Zeit mit wiederverwendbaren Vorlagen für häufige Berechnungen.',
    icon: '📋',
    page: 'TemplateManager'
  }
];

export default function FeatureDiscovery() {
  const [currentFeature, setCurrentFeature] = useState(0);
  const [dismissed, setDismissed] = useState([]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const seen = JSON.parse(localStorage.getItem('features_seen') || '[]');
    setDismissed(seen);
    
    // Show first unseen feature after 3 seconds
    const unseen = FEATURES.filter(f => !seen.includes(f.id));
    if (unseen.length > 0) {
      setTimeout(() => setShow(true), 3000);
    }
  }, []);

  const feature = FEATURES[currentFeature];
  const unseenFeatures = FEATURES.filter(f => !dismissed.includes(f.id));

  if (!show || unseenFeatures.length === 0) return null;

  const handleNext = () => {
    const nextUnseen = FEATURES.findIndex((f, idx) => idx > currentFeature && !dismissed.includes(f.id));
    if (nextUnseen !== -1) {
      setCurrentFeature(nextUnseen);
    } else {
      handleDismiss();
    }
  };

  const handleDismiss = () => {
    const updated = [...dismissed, feature.id];
    setDismissed(updated);
    localStorage.setItem('features_seen', JSON.stringify(updated));
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="fixed bottom-6 right-6 w-96 glass rounded-xl shadow-2xl p-6 z-50"
        >
          <button
            onClick={handleDismiss}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-4">
            <div className="text-4xl">{feature.icon}</div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-medium text-indigo-600 uppercase">
                  Neu entdecken
                </span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                {feature.description}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {FEATURES.map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === currentFeature ? 'w-6 bg-indigo-500' : 'w-1.5 bg-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <Button
                  onClick={handleNext}
                  size="sm"
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {currentFeature < FEATURES.length - 1 ? (
                    <>
                      Weiter <ArrowRight className="w-4 h-4 ml-1" />
                    </>
                  ) : (
                    'Fertig'
                  )}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}