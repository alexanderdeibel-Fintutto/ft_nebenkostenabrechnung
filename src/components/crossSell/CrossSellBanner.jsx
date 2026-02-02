/**
 * Cross-Sell Banner für Vermietify/FinTutto
 * Erscheint nach erfolgreicher Berechnung
 */

import { useState, useEffect } from 'react';
import { getSupabaseClient } from '../services/supabase';
import { Building2, ArrowRight, Check, Sparkles, X } from 'lucide-react';

export function CrossSellBanner({
  variant = 'vermietify',
  position = 'bottom',
  onDismiss,
  showAfterCalculations = 1
}) {
  const [visible, setVisible] = useState(false);
  const [calculationCount, setCalculationCount] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    checkVisibility();
  }, []);

  async function checkVisibility() {
    // Prüfen ob bereits dismissed
    const dismissedKey = `crosssell_dismissed_${variant}`;
    if (localStorage.getItem(dismissedKey)) {
      return;
    }

    // Zählen wie viele Berechnungen der User hat
    const supabase = getSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { count } = await supabase
        .from('user_documents')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('source_type', 'calculator');

      setCalculationCount(count || 0);
      
      // Zeigen wenn genug Berechnungen
      if ((count || 0) >= showAfterCalculations) {
        setVisible(true);
      }
    } else {
      // Für nicht-eingeloggte: Nach Session-Storage prüfen
      const sessionCount = parseInt(sessionStorage.getItem('calc_count') || '0');
      if (sessionCount >= showAfterCalculations) {
        setVisible(true);
      }
    }
  }

  function handleDismiss() {
    setVisible(false);
    setDismissed(true);
    localStorage.setItem(`crosssell_dismissed_${variant}`, 'true');
    onDismiss?.();
  }

  if (!visible || dismissed) return null;

  const config = variant === 'vermietify' ? VERMIETIFY_CONFIG : FINTUTTO_CONFIG;

  // Different layouts based on position
  if (position === 'modal') {
    return <CrossSellModal config={config} calculationCount={calculationCount} onDismiss={handleDismiss} />;
  }

  if (position === 'sidebar') {
    return <CrossSellSidebar config={config} calculationCount={calculationCount} onDismiss={handleDismiss} />;
  }

  // Default: Bottom Banner
  return (
    <div className={`fixed bottom-0 left-0 right-0 ${config.bgGradient} text-white p-4 shadow-lg z-50`}>
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="font-semibold">
              {calculationCount > 1 
                ? `Sie haben bereits ${calculationCount} Berechnungen erstellt!`
                : config.headline
              }
            </p>
            <p className="text-sm text-white/80">{config.subline}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <a
            href={config.url}
            className="bg-white text-gray-900 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 flex items-center gap-2"
          >
            {config.cta}
            <ArrowRight className="h-4 w-4" />
          </a>
          <button onClick={handleDismiss} className="text-white/60 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}


function CrossSellModal({ config, calculationCount, onDismiss }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden">
        {/* Header mit Gradient */}
        <div className={`${config.bgGradient} p-6 text-white text-center`}>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Sparkles className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold">
            {calculationCount > 1 
              ? `${calculationCount} Berechnungen gespeichert!`
              : config.headline
            }
          </h2>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-600 text-center mb-6">
            {config.modalDescription}
          </p>

          <div className="space-y-3 mb-6">
            {config.benefits.map((benefit, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-6 h-6 ${config.checkBg} rounded-full flex items-center justify-center`}>
                  <Check className={`h-4 w-4 ${config.checkColor}`} />
                </div>
                <span className="text-gray-700">{benefit}</span>
              </div>
            ))}
          </div>

          <a
            href={config.url}
            className={`block w-full ${config.buttonBg} text-white py-3 rounded-xl font-semibold text-center hover:opacity-90`}
          >
            {config.cta}
          </a>

          <button
            onClick={onDismiss}
            className="block w-full text-gray-500 py-2 mt-2 hover:text-gray-700"
          >
            Vielleicht später
          </button>
        </div>
      </div>
    </div>
  );
}


function CrossSellSidebar({ config, calculationCount, onDismiss }) {
  return (
    <div className={`relative ${config.bgLight} border ${config.borderColor} rounded-xl p-4`}>
      <button onClick={onDismiss} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">
        <X className="h-4 w-4" />
      </button>
      
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 ${config.iconBg} rounded-lg flex items-center justify-center`}>
          <Building2 className={`h-5 w-5 ${config.iconColor}`} />
        </div>
        <div>
          <p className="font-semibold text-sm">{config.sidebarTitle}</p>
          <p className="text-xs text-gray-500">{calculationCount} Berechnungen</p>
        </div>
      </div>

      <ul className="text-sm space-y-1 mb-3">
        {config.sidebarBenefits.map((b, i) => (
          <li key={i} className="flex items-center gap-2">
            <Check className={`h-3 w-3 ${config.checkColor}`} />
            {b}
          </li>
        ))}
      </ul>

      <a
        href={config.url}
        className={`block w-full ${config.buttonBg} text-white py-2 rounded-lg text-sm font-medium text-center`}
      >
        Kostenlos testen →
      </a>
    </div>
  );
}


const VERMIETIFY_CONFIG = {
  headline: 'Verwalten Sie Ihre Immobilien professionell',
  subline: 'Mit Vermietify haben Sie alle Berechnungen und Dokumente an einem Ort.',
  modalDescription: 'Ihre Berechnungen werden automatisch in Vermietify importiert. Verwalten Sie Ihre Immobilien, Mieter und Finanzen an einem Ort.',
  url: 'https://vermietify.de?ref=calc',
  cta: 'Vermietify entdecken',
  benefits: [
    'Alle Berechnungen automatisch importiert',
    'Mieter- und Objektverwaltung',
    'Nebenkostenabrechnung in Minuten',
    'Dokumente digital verwalten'
  ],
  sidebarTitle: 'Vermietify',
  sidebarBenefits: ['Alle Berechnungen', 'Mieterverwaltung', 'Kostenlos starten'],
  bgGradient: 'bg-gradient-to-r from-blue-600 to-blue-700',
  bgLight: 'bg-blue-50',
  borderColor: 'border-blue-200',
  iconBg: 'bg-blue-100',
  iconColor: 'text-blue-600',
  checkBg: 'bg-blue-100',
  checkColor: 'text-blue-600',
  buttonBg: 'bg-blue-600 hover:bg-blue-700'
};


const FINTUTTO_CONFIG = {
  headline: 'Professionelle Hausverwaltung',
  subline: 'Mit FinTutto verwalten Sie ganze Portfolios effizient.',
  modalDescription: 'Als professioneller Verwalter haben Sie Zugriff auf alle Analysen und Tools für Ihr gesamtes Portfolio.',
  url: 'https://fintutto.de?ref=calc',
  cta: 'FinTutto entdecken',
  benefits: [
    'Portfolio-Analysen und Berichte',
    'WEG- und Mietverwaltung',
    'DATEV-Schnittstelle',
    'Unbegrenzte Einheiten'
  ],
  sidebarTitle: 'FinTutto',
  sidebarBenefits: ['Portfolio-Tools', 'WEG-Verwaltung', '14 Tage testen'],
  bgGradient: 'bg-gradient-to-r from-indigo-600 to-purple-700',
  bgLight: 'bg-indigo-50',
  borderColor: 'border-indigo-200',
  iconBg: 'bg-indigo-100',
  iconColor: 'text-indigo-600',
  checkBg: 'bg-indigo-100',
  checkColor: 'text-indigo-600',
  buttonBg: 'bg-indigo-600 hover:bg-indigo-700'
};


export default CrossSellBanner;