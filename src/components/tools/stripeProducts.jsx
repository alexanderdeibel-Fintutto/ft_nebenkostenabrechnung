// ═══════════════════════════════════════════════════════════════════════════
// STRIPE PRODUCTS - FT_OCR_ZAEHLER
// Zentrale Konfiguration für alle Zahlungsprodukte der Zähler-App
// ═══════════════════════════════════════════════════════════════════════════

export const STRIPE_PRODUCTS = {
  // ══════════════════════════════════════════════════════════════════════════
  // STANDALONE ZÄHLER-APP ABOS
  // ══════════════════════════════════════════════════════════════════════════
  
  ZAEHLER_BASIC_MONTHLY: {
    name: 'Zähler Basic (Monatlich)',
    type: 'recurring',
    interval: 'month',
    price: 2.99,
    currency: 'eur',
    description: 'Unbegrenzt Zähler, Versorger-Verwaltung, exakte Kostenberechnung',
    features: [
      'Unbegrenzt viele Zähler in 1 Objekt',
      'OCR-Erkennung',
      'Versorgerverwaltung',
      'Exakte Kostenberechnung',
      'Verbrauchsanalysen',
      'PDF & CSV Export'
    ],
    limits: {
      buildings: 1,
      meters: -1,
      users: 1
    },
    metadata: {
      tier: 'basic',
      app: 'zaehler'
    },
    productId: 'price_zaehler_basic_monthly',
    stripeProductId: 'prod_zaehler_basic'
  },

  ZAEHLER_BASIC_YEARLY: {
    name: 'Zähler Basic (Jährlich)',
    type: 'recurring',
    interval: 'year',
    price: 29.90,
    currency: 'eur',
    description: 'Wie Basic Monthly - 2 Monate gratis!',
    savingsVsMonthly: 5.98,
    features: [
      'Alle Basic Features',
      '2 Monate gratis (spart 5,98€)'
    ],
    limits: {
      buildings: 1,
      meters: -1,
      users: 1
    },
    metadata: {
      tier: 'basic',
      app: 'zaehler',
      billing: 'yearly'
    },
    productId: 'price_zaehler_basic_yearly',
    stripeProductId: 'prod_zaehler_basic'
  },

  ZAEHLER_PREMIUM_MONTHLY: {
    name: 'Zähler Premium (Monatlich)',
    type: 'recurring',
    interval: 'month',
    price: 6.99,
    currency: 'eur',
    description: 'Multi-Objekt, Anbietervergleich, PV-Monitoring, Wärmepumpen-COP',
    features: [
      'Bis zu 5 Objekte',
      'Unbegrenzt Zähler',
      'Anbietervergleich & Wechsel',
      'PV-Monitoring (alle Hersteller)',
      'Wärmepumpen COP/JAZ',
      'Multi-User (bis 3 Personen)',
      'API-Zugang (Basic)',
      'Benchmark-Vergleich'
    ],
    limits: {
      buildings: 5,
      meters: -1,
      users: 3
    },
    metadata: {
      tier: 'premium',
      app: 'zaehler'
    },
    productId: 'price_zaehler_premium_monthly',
    stripeProductId: 'prod_zaehler_premium'
  },

  ZAEHLER_PREMIUM_YEARLY: {
    name: 'Zähler Premium (Jährlich)',
    type: 'recurring',
    interval: 'year',
    price: 69.90,
    currency: 'eur',
    description: 'Wie Premium Monthly - 2 Monate gratis!',
    savingsVsMonthly: 13.98,
    features: [
      'Alle Premium Features',
      '2 Monate gratis (spart 13,98€)'
    ],
    limits: {
      buildings: 5,
      meters: -1,
      users: 3
    },
    metadata: {
      tier: 'premium',
      app: 'zaehler',
      billing: 'yearly'
    },
    productId: 'price_zaehler_premium_yearly',
    stripeProductId: 'prod_zaehler_premium'
  },

  ZAEHLER_BUSINESS_MONTHLY: {
    name: 'Zähler Business (Monatlich)',
    type: 'recurring',
    interval: 'month',
    price: 19.90,
    currency: 'eur',
    description: 'Unbegrenzte Objekte, Teams, API, White-Label Reports',
    features: [
      'Unbegrenzt Objekte',
      'Unbegrenzt Zähler',
      'Unbegrenzt Users/Team',
      'Full API-Zugang',
      'White-Label Reports',
      'Bulk Import/Export',
      'Vermietify-Integration',
      'HausmeisterPro-Integration',
      'Custom Branding',
      'Priority Support'
    ],
    limits: {
      buildings: -1,
      meters: -1,
      users: -1
    },
    metadata: {
      tier: 'business',
      app: 'zaehler'
    },
    productId: 'price_zaehler_business_monthly',
    stripeProductId: 'prod_zaehler_business'
  },

  ZAEHLER_BUSINESS_YEARLY: {
    name: 'Zähler Business (Jährlich)',
    type: 'recurring',
    interval: 'year',
    price: 199.00,
    currency: 'eur',
    description: 'Wie Business Monthly - 2 Monate gratis!',
    savingsVsMonthly: 39.80,
    features: [
      'Alle Business Features',
      '2 Monate gratis (spart 39,80€)'
    ],
    limits: {
      buildings: -1,
      meters: -1,
      users: -1
    },
    metadata: {
      tier: 'business',
      app: 'zaehler',
      billing: 'yearly'
    },
    productId: 'price_zaehler_business_yearly',
    stripeProductId: 'prod_zaehler_business'
  }
};

// ══════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ══════════════════════════════════════════════════════════════════════════

export function getProductByStripeId(stripeId) {
  return Object.values(STRIPE_PRODUCTS).find(p => p.productId === stripeId);
}

export function getProductsByTier(tier) {
  return Object.values(STRIPE_PRODUCTS).filter(p => p.metadata?.tier === tier);
}

export function getRecurringProducts() {
  return Object.values(STRIPE_PRODUCTS).filter(p => p.type === 'recurring');
}

export function getOneTimeProducts() {
  return Object.values(STRIPE_PRODUCTS).filter(p => p.type === 'one_time');
}

export default STRIPE_PRODUCTS;