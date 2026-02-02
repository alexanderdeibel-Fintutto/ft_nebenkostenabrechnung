import React from 'react';
import { Button } from '@/components/ui/button';
import { Building2, FileText, Wrench, X } from 'lucide-react';
import { useSubscription } from '../integrations/stripe/hooks';

const FINTUTTO_APPS = [
  {
    id: 'vermietify',
    name: 'Vermietify',
    description: 'Professionelle Immobilienverwaltung',
    icon: Building2,
    color: 'from-indigo-500 to-purple-500',
    ctaText: 'Kostenlos starten',
    url: 'https://vermietify.de',
    benefits: ['Unbegrenzte Objekte', 'NK-Abrechnung', 'DATEV-Export']
  },
  {
    id: 'ft_ocr_zaehler',
    name: 'Zähler OCR',
    description: 'Zählerstände automatisch erfassen',
    icon: FileText,
    color: 'from-green-500 to-emerald-500',
    ctaText: 'Jetzt testen',
    url: 'https://zaehler.fintutto.de',
    benefits: ['OCR-Erkennung', 'Automatisiert', 'Fehlerlos']
  },
  {
    id: 'ft_formulare',
    name: 'Formulare',
    description: 'Rechtssichere Dokumente erstellen',
    icon: Wrench,
    color: 'from-orange-500 to-red-500',
    ctaText: 'Entdecken',
    url: 'https://formulare.fintutto.de',
    benefits: ['Mietverträge', 'Kündigungen', 'Übergabeprotokolle']
  }
];

export default function AppPromoBar() {
  const { activeApps, hasBundle } = useSubscription();
  const [dismissed, setDismissed] = React.useState(() => {
    const stored = localStorage.getItem('ft_crosssell_dismissed');
    return stored ? JSON.parse(stored) : {};
  });

  // Wenn Bundle oder alle Apps aktiv, nichts anzeigen
  if (hasBundle || FINTUTTO_APPS.every(app => activeApps.includes(app.id))) {
    return null;
  }

  // Finde Apps, die der User noch nicht hat
  const appsToPromote = FINTUTTO_APPS.filter(
    app => !activeApps.includes(app.id) && !dismissed[app.id]
  );

  if (appsToPromote.length === 0) return null;

  // Zeige nur die erste nicht-dismissed App
  const app = appsToPromote[0];
  const Icon = app.icon;

  const handleDismiss = (appId) => {
    const newDismissed = { ...dismissed, [appId]: Date.now() };
    localStorage.setItem('ft_crosssell_dismissed', JSON.stringify(newDismissed));
    setDismissed(newDismissed);
  };

  return (
    <div className={`relative bg-gradient-to-r ${app.color} text-white py-3 px-4 shadow-lg`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Icon className="w-6 h-6 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="font-semibold">{app.name}</div>
            <div className="text-sm opacity-90 hidden sm:block">{app.description}</div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            size="sm"
            variant="secondary"
            className="bg-white text-gray-900 hover:bg-gray-100"
            onClick={() => window.open(app.url, '_blank')}
          >
            {app.ctaText}
          </Button>
          <button
            onClick={() => handleDismiss(app.id)}
            className="p-1 hover:bg-white/20 rounded transition-colors"
            aria-label="Schließen"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}