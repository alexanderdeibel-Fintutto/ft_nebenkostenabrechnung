// FinTuttO Cross-Sell Engine - Konfiguration

// Grunderwerbsteuer nach Bundesland (für Rechner-Kontext)
export const GRUNDERWERBSTEUER = {
  'Baden-Württemberg': 5.0,
  'Bayern': 3.5,
  'Berlin': 6.0,
  'Brandenburg': 6.5,
  'Bremen': 5.0,
  'Hamburg': 5.5,
  'Hessen': 6.0,
  'Mecklenburg-Vorpommern': 6.0,
  'Niedersachsen': 5.0,
  'Nordrhein-Westfalen': 6.5,
  'Rheinland-Pfalz': 5.0,
  'Saarland': 6.5,
  'Sachsen': 5.5,
  'Sachsen-Anhalt': 5.0,
  'Schleswig-Holstein': 6.5,
  'Thüringen': 5.0
};

// App-Definitionen
export const APPS = {
  vermietify: {
    name: 'Vermietify',
    description: 'Immobilienverwaltung für Vermieter',
    icon: 'Building2',
    color: '#4F46E5',
    tiers: {
      free: { price: 0, limits: { buildings: 3, units: 5 } },
      basic: { price: 9.90, limits: { buildings: -1, units: -1 } },
      pro: { price: 29.90, features: ['datev', 'automation', 'reports'] },
      business: { price: 99.90, features: ['api', 'multi_user', 'priority_support'] }
    },
    addons: ['dms', 'banking', 'schufa', 'letterxpress']
  },
  mieterapp: {
    name: 'MieterApp',
    description: 'Alles für Mieter',
    icon: 'Home',
    color: '#10B981',
    tiers: {
      free: { price: 0, limits: { documents: 5 } },
      basic: { price: 4.90, features: ['documents', 'letterxpress'] },
      pro: { price: 9.90, features: ['rechtsassistent_unlimited'] }
    }
  },
  hausmeisterpro: {
    name: 'HausmeisterPro',
    description: 'Für Hausmeister & Facility Manager',
    icon: 'Wrench',
    color: '#F59E0B',
    tiers: {
      free: { price: 0, type: 'seat' },
      basic: { price: 14.90 },
      pro: { price: 29.90 }
    }
  },
  stb_connect: {
    name: 'STB-Connect',
    description: 'Steuerberater-Integration',
    icon: 'Calculator',
    color: '#6366F1',
    tiers: {
      pro: { price: 49.90 },
      business: { price: 149.00 }
    }
  },
  tools: {
    name: 'FinTuttO Tools',
    description: 'Kostenlose Rechner & Tools',
    icon: 'Sparkles',
    color: '#8B5CF6',
    tiers: {
      free: { price: 0 },
      premium: { price: 2.99, type: 'one_time' }
    }
  }
};

// Upgrade-Pfade
export const UPGRADE_PATHS = {
  vermietify: {
    free: { next: 'basic', benefit: 'unbegrenzte Objekte', price: '9,90' },
    basic: { next: 'pro', benefit: 'DATEV-Export & Automatisierung', price: '29,90' },
    pro: { next: 'business', benefit: 'API & Multi-User', price: '99,90' }
  },
  mieterapp: {
    free: { next: 'basic', benefit: 'Dokumente & LetterXpress', price: '4,90' },
    basic: { next: 'pro', benefit: 'Rechtsassistent unlimited', price: '9,90' }
  },
  hausmeisterpro: {
    free: { next: 'basic', benefit: 'Eigenständiges Abo', price: '14,90' },
    basic: { next: 'pro', benefit: 'Erweiterte Features', price: '29,90' }
  }
};

// Cross-App Empfehlungen
export const CROSS_APP_MATRIX = {
  // Von Tools zu Apps
  'tools:calc_rendite': [
    { app: 'vermietify', reason: 'Verwalte deine Immobilien professionell', userType: 'vermieter' }
  ],
  'tools:calc_nebenkosten': [
    { app: 'vermietify', reason: 'Erstelle rechtssichere NK-Abrechnungen', userType: 'vermieter' },
    { app: 'mieterapp', reason: 'Prüfe deine NK-Abrechnung automatisch', userType: 'mieter' }
  ],
  'tools:calc_mieterhoehung': [
    { app: 'vermietify', reason: 'Berechne und versende Mieterhöhungen', userType: 'vermieter' },
    { app: 'mieterapp', reason: 'Prüfe ob die Erhöhung rechtens ist', userType: 'mieter' }
  ],
  
  // Von App zu App
  'vermietify:many_buildings': [
    { app: 'hausmeisterpro', reason: 'Koordiniere deinen Hausmeister effizient' }
  ],
  'mieterapp:becomes_investor': [
    { app: 'vermietify', reason: 'Starte als Vermieter mit dem richtigen Tool' }
  ]
};

// Feature → Tier/Addon Mapping
export const FEATURE_REQUIREMENTS = {
  datev_export: { app: 'vermietify', tier: 'pro' },
  banking_integration: { app: 'vermietify', addon: 'banking' },
  letterxpress: { app: 'vermietify', tier: 'basic' },
  schufa_check: { app: 'vermietify', addon: 'schufa' },
  dms: { app: 'vermietify', addon: 'dms' },
  automation: { app: 'vermietify', tier: 'pro' },
  api_access: { app: 'vermietify', tier: 'business' },
  multi_user: { app: 'vermietify', tier: 'business' },
  rechtsassistent_unlimited: { app: 'mieterapp', tier: 'pro' },
  document_storage: { app: 'mieterapp', tier: 'basic' }
};

// Saisonale Trigger
export const SEASONAL_TRIGGERS = {
  1: { // Januar
    name: 'Steuer-Saison',
    recommendations: ['datev_export', 'stb_connect'],
    messaging: 'Perfekt für die Steuererklärung'
  },
  3: { // März
    name: 'NK-Abrechnung',
    recommendations: ['nk_feature', 'vermietify_pro'],
    messaging: 'NK-Abrechnungsfrist endet bald'
  },
  4: { // April
    name: 'NK-Abrechnung Peak',
    recommendations: ['nk_feature', 'vermietify_pro'],
    messaging: 'Jetzt NK-Abrechnungen erstellen'
  },
  7: { // Juli
    name: 'Mieterhöhung',
    recommendations: ['mieterhoehung_feature'],
    messaging: 'Nach dem neuen Mietspiegel'
  },
  9: { // September
    name: 'Heizperiode',
    recommendations: ['zaehler_feature'],
    messaging: 'Zählerablesung vorbereiten'
  },
  12: { // Dezember
    name: 'Jahresabschluss',
    recommendations: ['reporting', 'datev_export'],
    messaging: 'Jahresabschluss vorbereiten'
  }
};

// Messaging Templates
export const MESSAGING_TEMPLATES = {
  limit_reached_buildings: {
    icon: '🏠',
    headline: 'Du verwaltest bereits {count} Objekte',
    body: 'Mit {app} {tier} verwaltest du unbegrenzt viele Immobilien – für nur {price}€/Monat.',
    cta: 'Unbegrenzte Objekte freischalten',
    dismiss: 'Später'
  },
  limit_reached_units: {
    icon: '🏢',
    headline: 'Einheiten-Limit erreicht',
    body: 'Du hast das Maximum von {max} Einheiten erreicht. Upgrade jetzt für unbegrenzte Verwaltung.',
    cta: 'Jetzt upgraden',
    dismiss: 'Nicht jetzt'
  },
  feature_blocked: {
    icon: '🔒',
    headline: '{feature} freischalten',
    body: 'Diese Funktion ist ab {tier} verfügbar. Spare {benefit} mit diesem Upgrade.',
    cta: '{tier} freischalten',
    dismiss: 'Vielleicht später'
  },
  success_first_nk: {
    icon: '🎉',
    headline: 'Glückwunsch zur ersten Abrechnung!',
    body: 'Du hast gerade Stunden gespart. Mit Pro erstellst du auch den DATEV-Export automatisch.',
    cta: 'Pro-Features entdecken',
    dismiss: 'Erstmal genießen'
  },
  cross_app_tool_to_vermietify: {
    icon: '🚀',
    headline: 'Deine Immobilien professionell verwalten',
    body: 'Du hast gerade {tool} genutzt. Mit Vermietify behältst du alle Objekte im Griff.',
    cta: 'Vermietify kostenlos testen',
    dismiss: 'Nur der Rechner reicht'
  },
  cross_app_tool_to_mieterapp: {
    icon: '📱',
    headline: 'Alle Rechte als Mieter',
    body: 'Die MieterApp hilft dir, deine Ansprüche durchzusetzen – mit KI-Rechtsassistent.',
    cta: 'MieterApp entdecken',
    dismiss: 'Kein Interesse'
  },
  addon_banking: {
    icon: '🏦',
    headline: 'Schluss mit manuellem Eintippen',
    body: 'Du hast diesen Monat {count} Transaktionen manuell erfasst. Mit Banking passiert das automatisch.',
    cta: 'Banking verbinden',
    dismiss: 'Manuell ist ok'
  },
  seasonal_nk: {
    icon: '⏰',
    headline: 'NK-Abrechnung fällig in {weeks} Wochen',
    body: 'Die Abrechnungsfrist endet bald. Mit Pro erstellst du rechtssichere Abrechnungen in 10 Minuten.',
    cta: 'Jetzt vorbereiten',
    dismiss: 'Hab noch Zeit'
  }
};

// Regeln für Anzeige-Frequenz
export const DISPLAY_RULES = {
  maxPerSession: 1,
  cooldownAfterDismiss: 7, // Tage
  cooldownAfterClick: 3, // Tage
  minTimeBetweenShows: 60 * 60 * 1000, // 1 Stunde in ms
  dontShowDuringWorkflows: ['checkout', 'onboarding', 'critical_form']
};

export default {
  APPS,
  UPGRADE_PATHS,
  CROSS_APP_MATRIX,
  FEATURE_REQUIREMENTS,
  SEASONAL_TRIGGERS,
  MESSAGING_TEMPLATES,
  DISPLAY_RULES
};