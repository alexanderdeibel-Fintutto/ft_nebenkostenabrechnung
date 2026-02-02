// ═══════════════════════════════════════════════════════════════════════════
// FT_TEMPLATE - APP CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════
// 
// ANLEITUNG: Bei neuer App diese Datei anpassen!
// Suche nach "ÄNDERN:" für alle anzupassenden Stellen
//
// ═══════════════════════════════════════════════════════════════════════════

export const APP_CONFIG = {
  // ─────────────────────────────────────────────────────────────────────────
  // IDENTITÄT - ÄNDERN: Für jede neue App!
  // ─────────────────────────────────────────────────────────────────────────
  
  id: 'ft_calc_nebenkostenabrechnung',    // NK-Abrechnung App ID
  name: 'NK-Abrechnung',                   // Interner Name
  displayName: 'NK-Abrechnung',            // Anzeigename
  shortName: 'NK-Abr.',                    // Kurzer Name
  version: '1.0.0',
  
  description: 'Rechtssichere Nebenkostenabrechnungen nach BetrKV',
  tagline: 'Kostenabrechnung nach deutschem Mietrecht',
  
  // ─────────────────────────────────────────────────────────────────────────
  // URLS - ÄNDERN: Domain der App
  // ─────────────────────────────────────────────────────────────────────────
  
  urls: {
    base: 'https://nk.fintutto.de',
    api: 'https://aaefocdqgdgexkcrjhks.supabase.co',
    marketing: 'https://fintutto.de'
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // SUPABASE - NICHT ÄNDERN! (Zentral für alle Apps)
  // ─────────────────────────────────────────────────────────────────────────
  
  supabase: {
    url: 'https://aaefocdqgdgexkcrjhks.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZWZvY2RxZ2RnZXhrY3JqaGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3NjA0NzAsImV4cCI6MjA4NDMzNjQ3MH0.qsLTEZo7shbafWY9w4Fo7is9GDW-1Af1wup_iCy2vVQ'
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // CROSS-APP INTEGRATION - NK-Abrechnung App
  // ─────────────────────────────────────────────────────────────────────────
  
  ecosystem: {
    // In welche Apps sollen Daten synchronisiert werden?
    syncTargets: ['vermietify', 'hausmeisterpro', 'mieterapp'],
    
    // Welche Apps für Cross-Sell bewerben?
    crossSellTargets: [
      {
        appId: 'ft_ocr_zaehler',
        name: 'FT_OCR_Zähler',
        url: 'https://zaehler.fintutto.de',
        priority: 1,
        triggers: ['heating_cost_setup', 'consumption_needed'],
        messages: {
          default: 'Zählerstände schnell per Foto erfassen',
          after_success: 'Nutze die Zählerstände direkt für die Abrechnung'
        }
      },
      {
        appId: 'vermietify',
        name: 'Vermietify',
        url: 'https://vermietify.de',
        priority: 2,
        triggers: ['after_first_use', 'on_limit_reached'],
        messages: {
          default: 'Verwalte alle Immobilien zentral mit Vermietify',
          after_success: 'Alle Daten bereits in Vermietify vorhanden'
        }
      }
    ]
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // FEATURES - NK-Abrechnung App
  // ─────────────────────────────────────────────────────────────────────────
  
  features: {
    // Universelle Features
    auth: true,
    premium: true,
    crossSell: true,
    analytics: true,
    email: true,
    
    // KI-Features für NK-Abrechnung
    ai: {
      enabled: true,
      features: ['cost_allocation_suggestion', 'heating_calculation']
    },
    
    // App-spezifische Features
    operatingCosts: true,
    pdfGeneration: true,
    emailDelivery: true,
    costAnalytics: true,
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // TIER-SYSTEM - ÄNDERN: Preise und Limits!
  // ─────────────────────────────────────────────────────────────────────────
  
  tiers: {
    free: {
      name: 'Kostenlos',
      description: 'Für den Einstieg',
      price: { monthly: 0, yearly: 0 },
      limits: {
        // ÄNDERN: App-spezifische Limits
        items: 1,
        exports: 0,
        aiCalls: 5,
        storage: '100MB'
      },
      features: [
        'Basis-Funktionen',
        'Community-Support'
      ]
    },
    basic: {
      name: 'Basic',
      description: 'Für Einsteiger',
      price: { monthly: 4.99, yearly: 49.90 },  // ÄNDERN!
      stripePrices: {
        monthly: 'price_APPID_basic_monthly',   // ÄNDERN!
        yearly: 'price_APPID_basic_yearly'      // ÄNDERN!
      },
      limits: {
        items: 'unlimited',
        exports: 10,
        aiCalls: 50,
        storage: '1GB'
      },
      features: [
        'Alle Basis-Funktionen',
        'PDF-Export',
        'E-Mail-Support'
      ]
    },
    premium: {
      name: 'Premium',
      description: 'Für Fortgeschrittene',
      price: { monthly: 9.99, yearly: 99.90 },  // ÄNDERN!
      stripePrices: {
        monthly: 'price_APPID_premium_monthly', // ÄNDERN!
        yearly: 'price_APPID_premium_yearly'    // ÄNDERN!
      },
      limits: {
        items: 'unlimited',
        exports: 'unlimited',
        aiCalls: 200,
        storage: '10GB'
      },
      features: [
        'Alle Basic-Funktionen',
        'Erweiterte Analysen',
        'Priority-Support'
      ]
    },
    business: {
      name: 'Business',
      description: 'Für Profis',
      price: { monthly: 29.99, yearly: 299.90 },  // ÄNDERN!
      stripePrices: {
        monthly: 'price_APPID_business_monthly',  // ÄNDERN!
        yearly: 'price_APPID_business_yearly'     // ÄNDERN!
      },
      limits: {
        items: 'unlimited',
        exports: 'unlimited',
        aiCalls: 'unlimited',
        storage: '100GB',
        users: 10
      },
      features: [
        'Alle Premium-Funktionen',
        'Multi-User',
        'API-Zugang',
        'Dedicated Support'
      ]
    }
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // BRANDING - ÄNDERN: Farben und Logo!
  // ─────────────────────────────────────────────────────────────────────────
  
  branding: {
    logo: '/assets/logo.svg',        // ÄNDERN!
    logoAlt: '/assets/logo-alt.svg',
    favicon: '/assets/favicon.ico',
    
    colors: {
      primary: '#3B82F6',     // ÄNDERN: Hauptfarbe (Blau)
      secondary: '#6366F1',   // ÄNDERN: Sekundär (Indigo)
      accent: '#F59E0B',      // ÄNDERN: Akzent (Amber)
      
      // Meist gleich bleiben:
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
      
      background: '#F9FAFB',
      surface: '#FFFFFF',
      text: {
        primary: '#111827',
        secondary: '#6B7280',
        muted: '#9CA3AF'
      }
    },
    
    fonts: {
      heading: 'Inter, system-ui, sans-serif',
      body: 'Inter, system-ui, sans-serif',
      mono: 'JetBrains Mono, monospace'
    }
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // SEO - ÄNDERN: Für jede App!
  // ─────────────────────────────────────────────────────────────────────────
  
  seo: {
    title: 'FinTuttO App - Beschreibung',           // ÄNDERN!
    titleTemplate: '%s | FinTuttO App',              // ÄNDERN!
    description: 'App-Beschreibung für SEO...',      // ÄNDERN!
    keywords: ['fintutto', 'app'],                   // ÄNDERN!
    ogImage: '/assets/og-image.png',
    twitterHandle: '@fintutto'
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // NAVIGATION - ÄNDERN: App-spezifische Menüpunkte!
  // ─────────────────────────────────────────────────────────────────────────
  
  navigation: {
    main: [
      // ÄNDERN: Haupt-Navigation
      { label: 'Dashboard', path: '/dashboard', icon: 'Home' },
      { label: 'Hilfe', path: '/help', icon: 'HelpCircle' }
    ],
    
    user: [
      { label: 'Profil', path: '/profile', icon: 'User' },
      { label: 'Einstellungen', path: '/settings', icon: 'Settings' },
      { label: 'Abrechnung', path: '/billing', icon: 'CreditCard' }
    ],
    
    footer: [
      { label: 'Impressum', path: '/impressum' },
      { label: 'Datenschutz', path: '/datenschutz' },
      { label: 'AGB', path: '/agb' }
    ]
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // KONTAKT - Prüfen ob korrekt
  // ─────────────────────────────────────────────────────────────────────────
  
  contact: {
    company: 'FinTuttO GmbH',
    email: 'support@fintutto.de',
    phone: '+49 ...',
    address: {
      street: '...',
      zip: '...',
      city: '...',
      country: 'Deutschland'
    }
  },

  // ─────────────────────────────────────────────────────────────────────────
  // MESSAGING CONFIGURATION - Cross-App Kommunikation
  // ─────────────────────────────────────────────────────────────────────────
  
  messaging: {
    enabled: true,
    appId: 'ft_calc_nebenkostenabrechnung',
    userType: 'landlord',
    features: {
      directMessages: true,
      taskComments: true,
      documentDiscussions: true,
      groupChats: true,
      broadcasts: true
    },
    realtime: {
      enabled: true,
      reconnectInterval: 5000
    }
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

export function getAppId() {
  return APP_CONFIG.id;
}

export function getTier(tierName) {
  return APP_CONFIG.tiers[tierName];
}

export function getFeatureEnabled(featureName) {
  return APP_CONFIG.features[featureName] === true;
}

export function getCrossSellTargets() {
  return APP_CONFIG.ecosystem.crossSellTargets;
}

export default APP_CONFIG;