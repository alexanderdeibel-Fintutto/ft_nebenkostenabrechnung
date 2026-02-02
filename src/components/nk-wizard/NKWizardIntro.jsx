import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2, Clock, Shield } from 'lucide-react';

export default function NKWizardIntro({ onStart, onCancel }) {
  const benefits = [
    { icon: CheckCircle2, label: 'Nach deutschem Recht', desc: 'BetrKV konform' },
    { icon: Clock, label: 'Schnell erfasst', desc: '10-15 Minuten' },
    { icon: Shield, label: 'Rechtsicher', desc: 'Automatische Validierung' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 flex items-center justify-center p-4"
    >
      <div className="max-w-2xl w-full">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Nebenkostenabrechnung
          </h1>
          <p className="text-gray-600 text-lg">
            Erstelle rechtssichere NK-Abrechnungen in wenigen Schritten
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {benefits.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + idx * 0.1 }}
              >
                <Card className="text-center">
                  <CardContent className="p-6">
                    <Icon className="w-8 h-8 text-indigo-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-sm mb-1">{benefit.label}</h3>
                    <p className="text-xs text-gray-600">{benefit.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="bg-white border-indigo-200">
            <CardHeader>
              <CardTitle>Das erwartet dich</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-semibold">1</span>
                <div>
                  <p className="font-medium text-sm">Objekt & Zeitraum</p>
                  <p className="text-xs text-gray-600">Wähle dein Haus und den Abrechnungszeitraum</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-semibold">2</span>
                <div>
                  <p className="font-medium text-sm">Kosten erfassen</p>
                  <p className="text-xs text-gray-600">Gib deine Betriebskosten ein oder importiere sie</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-semibold">3</span>
                <div>
                  <p className="font-medium text-sm">Ergebnisse prüfen</p>
                  <p className="text-xs text-gray-600">Überprüfe die Berechnungen und passe an</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-semibold">4</span>
                <div>
                  <p className="font-medium text-sm">An Mieter versenden</p>
                  <p className="text-xs text-gray-600">Erstelle PDFs und sende sie ab</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="flex gap-3 mt-8"
        >
          <Button
            onClick={onCancel}
            variant="outline"
            className="flex-1"
          >
            Später
          </Button>
          <Button
            onClick={onStart}
            className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 gap-2"
          >
            Jetzt starten
            <ArrowRight className="w-4 h-4" />
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}