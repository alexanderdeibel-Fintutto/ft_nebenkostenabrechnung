import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const TOUR_CONTENT = {
  first_investor: [
    {
      title: '🧮 Dein erster Schritt',
      content: 'Starte mit dem Mietrendite-Rechner. Er führt dich Schritt für Schritt durch alle wichtigen Faktoren.',
      action: { label: 'Zum Rechner', page: 'Tool' }
    },
    {
      title: '💡 Verstehen statt raten',
      content: 'Jedes Feld hat eine Hilfe-Funktion. Klicke auf das "?" für detaillierte Erklärungen.',
      action: null
    },
    {
      title: '💾 Alles speichern',
      content: 'Speichere deine Berechnungen, um verschiedene Immobilien später zu vergleichen.',
      action: null
    },
    {
      title: '📚 Lernmaterial',
      content: 'Im Help Center findest du Tutorials und Guides für Einsteiger.',
      action: { label: 'Zum Help Center', page: 'HelpCenter' }
    }
  ],
  experienced_investor: [
    {
      title: '⚖️ Vergleichen leicht gemacht',
      content: 'Nutze den Vergleichsmodus, um mehrere Immobilien nebeneinander zu analysieren.',
      action: { label: 'Zum Vergleich', page: 'ComparisonMode' }
    },
    {
      title: '📊 Dashboard-Übersicht',
      content: 'Dein personalisiertes Dashboard zeigt alle wichtigen Kennzahlen auf einen Blick.',
      action: { label: 'Zum Dashboard', page: 'Dashboard' }
    },
    {
      title: '🤖 Automatisierung',
      content: 'Lass PDFs automatisch generieren und per E-Mail versenden.',
      action: null
    },
    {
      title: '👀 Watchlist',
      content: 'Beobachte interessante Objekte und erhalte Benachrichtigungen bei Änderungen.',
      action: { label: 'Zur Watchlist', page: 'Watchlist' }
    }
  ],
  professional: [
    {
      title: '👥 Team-Funktionen',
      content: 'Arbeite mit deinem Team zusammen. Teile Berechnungen und Vorlagen.',
      action: null
    },
    {
      title: '🎨 White-Label PDFs',
      content: 'Passe PDF-Reports mit deinem Logo und Branding an.',
      action: null
    },
    {
      title: '📋 Vorlagen-System',
      content: 'Erstelle wiederverwendbare Vorlagen für wiederkehrende Analysen.',
      action: { label: 'Zu Vorlagen', page: 'TemplateManager' }
    },
    {
      title: '🔌 API-Zugang',
      content: 'Integriere FinTuttO in deine bestehenden Systeme über unsere API.',
      action: { label: 'API Docs', page: 'ApiDocs' }
    }
  ],
  portfolio_builder: [
    {
      title: '📊 Portfolio-Analytics',
      content: 'Behalte den Überblick über dein gesamtes Immobilien-Portfolio.',
      action: { label: 'Zum Dashboard', page: 'Dashboard' }
    },
    {
      title: '🔔 Smart Alerts',
      content: 'Setze Alerts für Marktveränderungen und wichtige Kennzahlen.',
      action: null
    },
    {
      title: '📈 Trend-Analyse',
      content: 'Erkenne Markttrends und optimiere deine Investitionsstrategie.',
      action: null
    },
    {
      title: '🤖 Volle Automatisierung',
      content: 'Nutze Workflow-Regeln und Automatisierungen für maximale Effizienz.',
      action: null
    }
  ]
};

export default function PersonalizedTour({ userType = 'first_investor', onComplete }) {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  
  const steps = TOUR_CONTENT[userType] || TOUR_CONTENT.first_investor;
  const currentStep = steps[step];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleComplete = () => {
    localStorage.setItem('personalized_tour_completed', 'true');
    if (onComplete) onComplete();
  };

  const handleAction = () => {
    if (currentStep.action) {
      navigate(createPageUrl(currentStep.action.page));
      handleComplete();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-2xl glass rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Progress */}
        <div className="h-1 bg-gray-200">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-600 to-purple-600"
            initial={{ width: 0 }}
            animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Content */}
        <div className="p-8 md:p-12">
          <div className="flex justify-between items-start mb-6">
            <div className="text-sm text-gray-600">
              Schritt {step + 1} von {steps.length}
            </div>
            <button
              onClick={handleComplete}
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
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {currentStep.title}
              </h2>
              <p className="text-lg text-gray-700 leading-relaxed mb-8">
                {currentStep.content}
              </p>

              {currentStep.action && (
                <Button
                  onClick={handleAction}
                  variant="outline"
                  className="mb-6"
                >
                  {currentStep.action.label} →
                </Button>
              )}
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

            <div className="flex gap-1.5">
              {steps.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-2 h-2 rounded-full transition-all ${
                    idx === step ? 'w-8 bg-indigo-600' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            <Button
              onClick={handleNext}
              className="bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2"
            >
              {step === steps.length - 1 ? (
                <>
                  Los geht's! <Check className="w-4 h-4" />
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
    </div>
  );
}