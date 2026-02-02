import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

const USER_TYPES = [
  {
    id: 'first_investor',
    emoji: '🌱',
    title: 'Erstinvestor',
    description: 'Ich plane meine erste Immobilieninvestition',
    features: ['Schritt-für-Schritt Anleitungen', 'Grundlagen-Tutorials', 'Vereinfachte Ansichten'],
    color: 'from-green-500 to-emerald-600'
  },
  {
    id: 'experienced_investor',
    emoji: '💼',
    title: 'Erfahrener Investor',
    description: 'Ich habe bereits in Immobilien investiert',
    features: ['Erweiterte Analysen', 'Portfolio-Übersicht', 'Marktvergleiche'],
    color: 'from-blue-500 to-indigo-600'
  },
  {
    id: 'professional',
    emoji: '🏢',
    title: 'Immobilienprofi',
    description: 'Makler, Berater oder Entwickler',
    features: ['Team-Funktionen', 'API-Zugang', 'White-Label Reports'],
    color: 'from-purple-500 to-pink-600'
  },
  {
    id: 'portfolio_builder',
    emoji: '📊',
    title: 'Portfolio-Aufbauer',
    description: 'Ich baue systematisch ein Portfolio auf',
    features: ['Portfolio-Analytics', 'Automatisierung', 'Markt-Alerts'],
    color: 'from-orange-500 to-red-600'
  }
];

export default function UserTypeSelection({ onComplete }) {
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    if (!selected) return;
    
    setLoading(true);
    try {
      const user = await base44.auth.me();
      
      // Update or create user preferences
      const existingPrefs = await base44.entities.UserPreferences.filter({ user_email: user.email });
      
      if (existingPrefs.length > 0) {
        await base44.entities.UserPreferences.update(existingPrefs[0].id, {
          user_type: selected,
          onboarding_completed: true
        });
      } else {
        await base44.entities.UserPreferences.create({
          user_email: user.email,
          user_type: selected,
          onboarding_completed: true
        });
      }
      
      localStorage.setItem('user_type_selected', 'true');
      if (onComplete) onComplete(selected);
    } catch (error) {
      console.error('Error saving user type:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-5xl"
      >
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-block mb-4 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full text-sm font-medium text-indigo-600"
          >
            Schritt 1 von 2
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-5xl font-bold text-gray-900 mb-4"
          >
            Willkommen bei FinTuttO! 🎉
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xl text-gray-600 max-w-2xl mx-auto"
          >
            Wähle deinen Nutzertyp, damit wir die App perfekt auf deine Bedürfnisse anpassen können
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {USER_TYPES.map((type, idx) => (
            <motion.button
              key={type.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + idx * 0.1 }}
              onClick={() => setSelected(type.id)}
              className={`relative p-6 rounded-2xl border-2 transition-all text-left ${
                selected === type.id
                  ? 'border-indigo-500 bg-white shadow-2xl scale-105'
                  : 'border-gray-200 bg-white/80 hover:border-gray-300 hover:shadow-lg'
              }`}
            >
              {selected === type.id && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-4 right-4 w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center"
                >
                  <Check className="w-5 h-5 text-white" />
                </motion.div>
              )}

              <div className="flex items-start gap-4">
                <div className={`text-5xl bg-gradient-to-br ${type.color} p-4 rounded-2xl`}>
                  {type.emoji}
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {type.title}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {type.description}
                  </p>
                  <div className="space-y-2">
                    {type.features.map((feature, featureIdx) => (
                      <div key={featureIdx} className="flex items-center gap-2 text-sm text-gray-700">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex justify-center"
        >
          <Button
            onClick={handleComplete}
            disabled={!selected || loading}
            size="lg"
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-6 text-lg"
          >
            {loading ? 'Wird gespeichert...' : (
              <>
                Weiter zur Tour <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center text-sm text-gray-500 mt-6"
        >
          Du kannst deinen Nutzertyp jederzeit in den Einstellungen ändern
        </motion.p>
      </motion.div>
    </div>
  );
}