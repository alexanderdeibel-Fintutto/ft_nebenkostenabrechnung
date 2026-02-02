import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

const TOUR_STEPS = [
  {
    id: 'welcome',
    title: '👋 Willkommen bei FinTuttO!',
    content: 'Lass uns dir die wichtigsten Funktionen zeigen. Die Tour dauert nur 2 Minuten.',
    position: 'center'
  },
  {
    id: 'nav',
    title: 'Navigation',
    content: 'Hier findest du alle Hauptfunktionen. Klicke auf eine Seite um loszulegen.',
    target: 'nav',
    position: 'bottom'
  },
  {
    id: 'command',
    title: 'Schnellzugriff ⚡',
    content: 'Drücke ⌘K (oder Strg+K) um überall schnell auf alle Funktionen zuzugreifen.',
    position: 'center'
  },
  {
    id: 'calculator',
    title: 'Mietrendite berechnen',
    content: 'Starte hier deine erste Berechnung. Wähle zwischen Schnellcheck und Detail-Wizard.',
    position: 'center'
  },
  {
    id: 'features',
    title: 'Premium-Features',
    content: 'Nutze PDF-Export, Automatisierung, Vorlagen und mehr für maximale Effizienz.',
    position: 'center'
  },
  {
    id: 'help',
    title: 'Hilfe jederzeit verfügbar',
    content: 'Klicke auf das Fragezeichen rechts unten für kontextbezogene Hilfe.',
    position: 'center'
  }
];

export default function GuidedTour({ onComplete }) {
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const checkTourStatus = async () => {
      try {
        const user = await base44.auth.me();
        if (!user) return;
        
        const prefs = await base44.entities.UserPreferences.filter({ user_email: user.email });
        if (prefs.length === 0 || !prefs[0].onboarding_completed) {
          setTimeout(() => setActive(true), 1000);
        }
      } catch (error) {
        console.error('Error checking tour status:', error);
        setTimeout(() => setActive(true), 1000);
      }
    };
    checkTourStatus();
  }, []);

  const currentStep = TOUR_STEPS[step];

  const handleNext = () => {
    if (step < TOUR_STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleComplete = async () => {
    try {
      const user = await base44.auth.me();
      if (!user) return;
      
      const prefs = await base44.entities.UserPreferences.filter({ user_email: user.email });
      if (prefs.length > 0) {
        await base44.entities.UserPreferences.update(prefs[0].id, { onboarding_completed: true });
      } else {
        await base44.entities.UserPreferences.create({ user_email: user.email, onboarding_completed: true });
      }
    } catch (error) {
      console.error('Error marking onboarding complete:', error);
    }
    localStorage.setItem('guided_tour_completed', 'true');
    setActive(false);
    if (onComplete) onComplete();
  };

  const handleSkip = async () => {
    try {
      const user = await base44.auth.me();
      if (!user) return;
      
      const prefs = await base44.entities.UserPreferences.filter({ user_email: user.email });
      if (prefs.length > 0) {
        await base44.entities.UserPreferences.update(prefs[0].id, { onboarding_completed: true });
      } else {
        await base44.entities.UserPreferences.create({ user_email: user.email, onboarding_completed: true });
      }
    } catch (error) {
      console.error('Error marking onboarding complete:', error);
    }
    localStorage.setItem('guided_tour_completed', 'true');
    setActive(false);
    if (onComplete) onComplete();
  };

  if (!active) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-md glass rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Progress */}
          <div className="h-1 bg-gray-200">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-600 to-purple-600"
              initial={{ width: 0 }}
              animate={{ width: `${((step + 1) / TOUR_STEPS.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {/* Content */}
          <div className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div className="text-sm text-gray-600">
                Schritt {step + 1} von {TOUR_STEPS.length}
              </div>
              <button
                onClick={handleSkip}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  {currentStep.title}
                </h2>
                <p className="text-gray-700 leading-relaxed mb-8">
                  {currentStep.content}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <Button
                onClick={handleBack}
                variant="ghost"
                disabled={step === 0}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Zurück
              </Button>

              <div className="flex gap-1">
                {TOUR_STEPS.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      idx === step ? 'bg-indigo-600' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>

              <Button
                onClick={handleNext}
                className="bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2"
              >
                {step === TOUR_STEPS.length - 1 ? (
                  <>
                    Fertig <Check className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Weiter <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}