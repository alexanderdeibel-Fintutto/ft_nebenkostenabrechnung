import React from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, CheckCircle, ArrowRight, Sparkles, 
  File, Users, Calculator, BarChart3, Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function VermietifyPromotion() {
  const features = [
    { icon: Building2, text: 'Unbegrenzt Objekte verwalten' },
    { icon: Users, text: 'Mieter & Verträge organisieren' },
    { icon: File, text: 'Nebenkostenabrechnungen erstellen' },
    { icon: Calculator, text: 'Alle Premium-Rechner inklusive' },
    { icon: BarChart3, text: 'Rendite-Tracking & Analysen' },
    { icon: Shield, text: 'DSGVO-konform & sicher' }
  ];

  return (
    <motion.div 
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-8 text-white mb-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-purple-400/20 rounded-full blur-3xl" />
      </div>

      <div className="relative">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          {/* Left side - Content */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <Building2 className="w-7 h-7 text-white" />
              </div>
              <div>
                <Badge className="bg-white/20 text-white border-white/30 mb-1">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Das komplette Ökosystem
                </Badge>
                <h3 className="text-2xl font-bold">Vermietify</h3>
              </div>
            </div>

            <p className="text-blue-100 text-lg mb-6 max-w-lg">
              Du verwaltest mehrere Immobilien? Mit Vermietify hast du alles im Griff – 
              Objekte, Mieter, Dokumente und alle Rechner an einem Ort.
            </p>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {features.map((feature, i) => (
                <motion.div 
                  key={i}
                  className="flex items-center gap-2 text-sm text-blue-100"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                  {feature.text}
                </motion.div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a href="https://vermietify.de" target="_blank" rel="noopener noreferrer">
                <Button 
                  size="lg" 
                  className="bg-white text-indigo-600 hover:bg-blue-50 font-semibold shadow-lg"
                >
                  14 Tage kostenlos testen
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </a>
              <div className="text-sm text-blue-200">
                Ab <span className="font-bold text-white">€19/Monat</span> · Keine Kreditkarte nötig
              </div>
            </div>
          </div>

          {/* Right side - Visual */}
          <div className="hidden lg:block">
            <div className="relative">
              <div className="w-64 h-48 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                    <Building2 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-xs text-white/60">Dein Portfolio</div>
                    <div className="text-sm font-semibold">3 Objekte · 12 Einheiten</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-white/20 rounded-full w-full" />
                  <div className="h-3 bg-white/20 rounded-full w-3/4" />
                  <div className="h-3 bg-white/20 rounded-full w-5/6" />
                </div>
                <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-green-500 rounded-xl flex items-center justify-center shadow-lg">
                  <div className="text-center">
                    <div className="text-2xl font-bold">4,8%</div>
                    <div className="text-xs">Rendite</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}