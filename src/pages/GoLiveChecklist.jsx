import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, Rocket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function GoLiveChecklist() {
  const [phase, setPhase] = useState(1);

  const phases = [
    {
      number: 1,
      name: '🔍 Pre-Launch Validation',
      items: [
        { done: true, name: 'Alle Tests grün ✓' },
        { done: true, name: 'Security Audit abgeschlossen ✓' },
        { done: true, name: 'Performance optimiert ✓' },
        { done: true, name: 'Alle Payment-Provider getestet ✓' },
        { done: false, name: 'Analytics eingestellt ⏳' },
        { done: false, name: 'Monitoring aktiv ⏳' }
      ]
    },
    {
      number: 2,
      name: '📢 Launch Day',
      items: [
        { done: false, name: 'Database Backup ⏳' },
        { done: false, name: 'DNS auf Produktionsserver umleiten ⏳' },
        { done: false, name: 'SSL-Zertifikat validieren ⏳' },
        { done: false, name: 'Monitoring & Alerts aktiv ⏳' },
        { done: false, name: 'Support Team bereit ⏳' },
        { done: false, name: 'Launch Notification senden ⏳' }
      ]
    },
    {
      number: 3,
      name: '👀 Post-Launch Monitoring',
      items: [
        { done: false, name: 'Error Logs überwachen ⏳' },
        { done: false, name: 'User Feedback sammeln ⏳' },
        { done: false, name: 'Performance Metrics checken ⏳' },
        { done: false, name: 'Critical Bugs fixen ⏳' },
        { done: false, name: 'Support Tickets bearbeiten ⏳' }
      ]
    }
  ];

  const currentPhase = phases[phase - 1];
  const overallProgress = Math.round(
    (phases.flatMap(p => p.items).filter(i => i.done).length / 
     phases.flatMap(p => p.items).length) * 100
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🚀 Go-Live Checklist</h1>
          <p className="text-gray-600 mb-8">FinTuttO Launch-Vorbereitung</p>
        </motion.div>

        {/* Overall Progress */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          <Card className="glass mb-8">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-gray-700">Gesamt-Fortschritt</span>
                <span className="text-3xl font-bold text-indigo-600">{overallProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${overallProgress}%` }}
                  transition={{ duration: 1 }}
                  className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Phase Selector */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="flex gap-2 mb-8">
          {phases.map((p) => (
            <button
              key={p.number}
              onClick={() => setPhase(p.number)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                phase === p.number
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Phase {p.number}
            </button>
          ))}
        </motion.div>

        {/* Current Phase */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          key={phase}
          className="space-y-3 mb-8"
        >
          <h2 className="text-2xl font-bold text-gray-900">{currentPhase.name}</h2>
          {currentPhase.items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * i }}
            >
              <Card className={`${item.done ? 'bg-green-50' : 'bg-white'} hover:shadow-lg transition-shadow`}>
                <CardContent className="py-4 px-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {item.done ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-yellow-600" />
                    )}
                    <span className={`font-medium ${item.done ? 'text-green-700' : 'text-gray-900'}`}>
                      {item.name}
                    </span>
                  </div>
                  {item.done && <Badge className="bg-green-100 text-green-800">✓ Done</Badge>}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Launch Button */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          {overallProgress === 100 ? (
            <Button className="w-full h-14 bg-gradient-to-r from-indigo-600 to-purple-600 hover:shadow-lg text-white text-lg">
              <Rocket className="w-6 h-6 mr-2" />
              🚀 Go Live!
            </Button>
          ) : (
            <Card className="glass border-yellow-200">
              <CardContent className="py-4 px-6">
                <p className="text-sm text-yellow-700">
                  ⚠️ Alle Punkte müssen abgehakt sein bevor du live gehen kannst. Fortschritt: {overallProgress}%
                </p>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
}