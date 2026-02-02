import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, TrendingUp, AlertCircle, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { colors, animations } from '@/components/ui/theme';

export default function FinancingTimeline({ formData, results }) {
  const darlehensbetrag = formData.darlehensbetrag || (formData.kaufpreis - formData.eigenkapital);
  const zinsbindung = formData.zinsbindung || 10;
  const zinssatz = formData.zinssatz || 3.5;
  const tilgungssatz = formData.tilgungssatz || 2;
  const sollzinsnachZinsbindung = formData.sollzinsnachZinsbindung || 4.0;

  // Berechne Restschuld nach Zinsbindung
  const calculateRestschuld = () => {
    const monatszins = zinssatz / 100 / 12;
    const monatlicheRate = darlehensbetrag * (monatszins + tilgungssatz / 100 / 12);
    const monate = zinsbindung * 12;
    
    let restschuld = darlehensbetrag;
    for (let i = 0; i < monate; i++) {
      const zinsanteil = restschuld * monatszins;
      const tilgungsanteil = monatlicheRate - zinsanteil;
      restschuld -= tilgungsanteil;
    }
    return Math.max(0, restschuld);
  };

  const restschuld = calculateRestschuld();
  const getilgtInZinsbindung = darlehensbetrag - restschuld;
  const tilgungsquote = (getilgtInZinsbindung / darlehensbetrag) * 100;

  // Berechne Anschlussfinanzierung
  const neueMonatlicheRate = restschuld * (sollzinsnachZinsbindung / 100 / 12 + tilgungssatz / 100 / 12);
  const mehrkosten = neueMonatlicheRate - (darlehensbetrag * (zinssatz / 100 / 12 + tilgungssatz / 100 / 12));

  const milestones = [
    {
      year: 0,
      label: 'Darlehensbeginn',
      amount: darlehensbetrag,
      description: 'Aufnahme des Darlehens',
      color: 'blue'
    },
    {
      year: zinsbindung,
      label: 'Ende Zinsbindung',
      amount: restschuld,
      description: `${tilgungsquote.toFixed(1)}% getilgt`,
      color: 'purple'
    },
    {
      year: zinsbindung + 10,
      label: 'Nach 10 Jahren',
      amount: restschuld * 0.6, // Grobe Schätzung
      description: 'Anschlussfinanzierung läuft',
      color: 'green'
    }
  ];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        {...animations.fadeInUp}
        transition={{ duration: 0.4 }}
        className="space-y-4 sm:space-y-6"
      >
        <Card className="overflow-hidden bg-gradient-to-br from-white to-indigo-50/30 border-indigo-100 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white pb-8">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Calendar className="w-5 h-5 sm:w-6 sm:h-6" />
              Finanzierungs-Timeline
            </CardTitle>
            <p className="text-indigo-100 text-xs sm:text-sm mt-2">
              Visualisiere deine Finanzierung über {zinsbindung + 10} Jahre
            </p>
          </CardHeader>
          <CardContent className="space-y-6 sm:space-y-8 pt-6 sm:pt-8 px-4 sm:px-6">
            {/* Timeline Visualization - Mobile optimiert */}
            <div className="relative py-4">
              {/* Background line - hidden on small mobile */}
              <div className="absolute top-6 sm:top-8 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-200 via-purple-200 to-green-200 hidden sm:block" />
              
              {/* Progressive line animation */}
              <motion.div
                className="absolute top-6 sm:top-8 left-0 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 hidden sm:block"
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 2, ease: 'easeInOut' }}
              />
              
              <div className="flex flex-col sm:flex-row sm:justify-between gap-8 sm:gap-4 relative">
                {milestones.map((milestone, idx) => {
                  const colorMap = {
                    blue: 'from-blue-400 to-blue-600',
                    purple: 'from-purple-400 to-purple-600',
                    green: 'from-green-400 to-green-600'
                  };
                  
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 30, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        delay: idx * 0.3,
                        type: 'spring',
                        stiffness: 200,
                        damping: 20
                      }}
                      className="flex flex-col items-center sm:items-center"
                      style={{ flex: 1 }}
                    >
                      {/* Animated dot */}
                      <motion.div
                        className={`relative w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br ${colorMap[milestone.color]} shadow-xl z-10`}
                        whileHover={{ scale: 1.3 }}
                        transition={{ type: 'spring', stiffness: 400 }}
                      >
                        <motion.div
                          className={`absolute inset-0 rounded-full bg-gradient-to-br ${colorMap[milestone.color]} opacity-40`}
                          animate={{
                            scale: [1, 1.8, 1],
                            opacity: [0.4, 0, 0.4]
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeInOut'
                          }}
                        />
                      </motion.div>
                      
                      {/* Content card */}
                      <motion.div
                        className="mt-4 sm:mt-6 text-center w-full sm:w-auto px-3 py-4 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow"
                        whileHover={{ y: -4 }}
                      >
                        <Badge variant="outline" className="mb-2 text-xs">
                          Jahr {milestone.year}
                        </Badge>
                        <p className="text-xs sm:text-sm font-semibold text-gray-900 mb-1">
                          {milestone.label}
                        </p>
                        <motion.p
                          className="text-lg sm:text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
                          initial={{ scale: 0.5 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: idx * 0.3 + 0.2, type: 'spring' }}
                        >
                          {milestone.amount.toLocaleString('de-DE', {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0
                          })} €
                        </motion.p>
                        <p className="text-xs text-gray-600 mt-1">{milestone.description}</p>
                      </motion.div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

          {/* Zinsbindung Details - Responsive Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pt-6 border-t border-gray-200">
            <motion.div
              className="p-4 sm:p-5 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-blue-200"
              whileHover={{ y: -2 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <p className="text-xs sm:text-sm text-blue-700 font-semibold mb-2">Restschuld nach Zinsbindung</p>
              <p className="text-xl sm:text-2xl font-bold text-blue-900">
                {restschuld.toLocaleString('de-DE', {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                })} €
              </p>
              <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {tilgungsquote.toFixed(1)}% getilgt
              </p>
            </motion.div>

            <motion.div
              className="p-4 sm:p-5 bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-purple-200"
              whileHover={{ y: -2 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
              <p className="text-xs sm:text-sm text-purple-700 font-semibold mb-2">Getilgt in {zinsbindung} Jahren</p>
              <p className="text-xl sm:text-2xl font-bold text-purple-900">
                {getilgtInZinsbindung.toLocaleString('de-DE', {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                })} €
              </p>
              <p className="text-xs text-purple-600 mt-1">
                Bei {tilgungssatz}% Tilgung
              </p>
            </motion.div>

            <motion.div
              className="p-4 sm:p-5 bg-gradient-to-br from-green-50 to-green-100/50 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-green-200 sm:col-span-2 lg:col-span-1"
              whileHover={{ y: -2 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
            >
              <p className="text-xs sm:text-sm text-green-700 font-semibold mb-2">Gezahlte Zinsen gesamt</p>
              <p className="text-xl sm:text-2xl font-bold text-green-900">
                {(results?.zinskosten_finanzierung || 0).toLocaleString('de-DE', {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                })} €
              </p>
              <p className="text-xs text-green-600 mt-1">
                Über die Laufzeit
              </p>
            </motion.div>
          </div>

          {/* Anschlussfinanzierung Warning */}
          {sollzinsnachZinsbindung > zinssatz && (
            <motion.div
              className="p-4 sm:p-5 bg-gradient-to-br from-orange-50 to-orange-100/50 border-2 border-orange-300 rounded-xl shadow-md"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 }}
            >
              <div className="flex flex-col sm:flex-row items-start gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-orange-900 mb-2 text-sm sm:text-base">
                    ⚠️ Zinsänderungsrisiko nach Zinsbindung
                  </p>
                  <p className="text-xs sm:text-sm text-orange-800 mb-3 leading-relaxed">
                    Bei einem Anschlusszins von <span className="font-semibold">{sollzinsnachZinsbindung}%</span> erhöht sich deine monatliche Rate um ca.{' '}
                    <span className="font-semibold">{mehrkosten.toLocaleString('de-DE', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })} €</span>{' '}
                    auf{' '}
                    <span className="font-semibold">{neueMonatlicheRate.toLocaleString('de-DE', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })} €</span>.
                  </p>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-orange-700 bg-orange-100/50 px-3 py-2 rounded-lg">
                    <TrendingUp className="w-4 h-4 flex-shrink-0" />
                    <span>Plane diesen Mehraufwand bei deiner Kalkulation ein</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tilgungsplan Teaser */}
          <motion.div
            className="p-4 sm:p-5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg text-white"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm sm:text-base font-semibold mb-1">
                  💡 Profi-Tipp: Längere Zinsbindung wählen
                </p>
                <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
                  Bei aktuell niedrigen Zinsen lohnt sich oft eine Zinsbindung von 15-20 Jahren, um dich langfristig gegen steigende Zinsen abzusichern.
                </p>
              </div>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
    </AnimatePresence>
  );
}