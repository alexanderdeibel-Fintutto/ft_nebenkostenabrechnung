import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, X, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';

const TIPS = [
  {
    id: 'comparison_tip',
    trigger: 'multiple_calculations',
    title: 'Mehrere Berechnungen?',
    message: 'Du hast schon mehrere Immobilien berechnet. Nutze den Vergleichsmodus, um sie nebeneinander zu sehen!',
    action: { label: 'Zum Vergleich', page: 'ComparisonMode' },
    icon: '⚖️'
  },
  {
    id: 'watchlist_tip',
    trigger: 'saved_calculation',
    title: 'Immobilie beobachten?',
    message: 'Füge interessante Immobilien zur Watchlist hinzu und lass dich bei Änderungen benachrichtigen!',
    action: { label: 'Zur Watchlist', page: 'Watchlist' },
    icon: '👀'
  },
  {
    id: 'automation_tip',
    trigger: 'frequent_pdf_export',
    title: 'PDFs oft exportiert?',
    message: 'Automatisiere deine PDF-Generierung! Lass Reports täglich, wöchentlich oder bei Ereignissen erstellen.',
    action: { label: 'Automatisierung einrichten', page: 'Tool' },
    icon: '🤖'
  },
  {
    id: 'template_tip',
    trigger: 'similar_calculations',
    title: 'Ähnliche Berechnungen?',
    message: 'Erstelle eine Vorlage für häufig verwendete Szenarien und spare Zeit!',
    action: { label: 'Vorlage erstellen', page: 'TemplateManager' },
    icon: '📋'
  },
  {
    id: 'dashboard_tip',
    trigger: 'return_user',
    title: 'Willkommen zurück!',
    message: 'Im Dashboard findest du alle wichtigen Kennzahlen und Aktivitäten auf einen Blick.',
    action: { label: 'Zum Dashboard', page: 'Dashboard' },
    icon: '📊'
  }
];

export default function ProactiveTips() {
  const [currentTip, setCurrentTip] = useState(null);
  const [dismissed, setDismissed] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const dismissedTips = JSON.parse(localStorage.getItem('dismissed_tips') || '[]');
    setDismissed(dismissedTips);
    
    // Check for tip conditions
    checkTipConditions();
  }, []);

  const checkTipConditions = async () => {
    try {
      const user = await base44.auth.me();
      let calculations = [];
      
      try {
        calculations = await base44.entities.Scenario.filter({ created_by: user.email });
      } catch {
        // Scenario entity doesn't exist, skip tip conditions
        return;
      }
      
      // Multiple calculations → suggest comparison
      if (calculations.length >= 3 && !dismissed.includes('comparison_tip')) {
        setTimeout(() => setCurrentTip(TIPS[0]), 2000);
      }
      // Has saved calculations → suggest watchlist
      else if (calculations.length >= 1 && !dismissed.includes('watchlist_tip')) {
        setTimeout(() => setCurrentTip(TIPS[1]), 3000);
      }
      // Return user → suggest dashboard
      else if (calculations.length >= 1 && !dismissed.includes('dashboard_tip')) {
        setTimeout(() => setCurrentTip(TIPS[4]), 2000);
      }
    } catch (error) {
      console.error('Error checking tip conditions:', error);
    }
  };

  const handleDismiss = () => {
    if (currentTip) {
      const updated = [...dismissed, currentTip.id];
      setDismissed(updated);
      localStorage.setItem('dismissed_tips', JSON.stringify(updated));
    }
    setCurrentTip(null);
  };

  const handleAction = () => {
    if (currentTip?.action) {
      navigate(createPageUrl(currentTip.action.page));
      handleDismiss();
    }
  };

  if (!currentTip) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 400 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 400 }}
        className="fixed bottom-6 right-6 w-96 glass rounded-xl shadow-2xl p-6 z-40 border-2 border-indigo-200"
      >
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-4">
          <div className="text-4xl">{currentTip.icon}</div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4 text-yellow-500" />
              <span className="text-xs font-medium text-yellow-600 uppercase">
                Tipp
              </span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {currentTip.title}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {currentTip.message}
            </p>

            {currentTip.action && (
              <Button
                onClick={handleAction}
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2"
              >
                {currentTip.action.label}
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}