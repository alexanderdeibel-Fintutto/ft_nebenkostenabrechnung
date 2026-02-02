// Premium-Service für Module-Verwaltung und Zugriffsprüfung
import { base44 } from '@/api/base44Client';

const PREMIUM_CONFIG = {
  modules: {
    steuer: {
      id: 'premium_steuer',
      name: 'Steuerberechnung',
      price: 4.99,
      stripe_price_id: 'price_premium_steuer_single'
    },
    prognose: {
      id: 'premium_prognose',
      name: '10-Jahres-Prognose',
      price: 4.99,
      stripe_price_id: 'price_premium_prognose_single'
    },
    pdf: {
      id: 'premium_pdf',
      name: 'Bank-PDF Export',
      price: 2.99,
      stripe_price_id: 'price_premium_pdf_single'
    },
    bundle: {
      id: 'premium_bundle',
      name: 'Komplett-Paket',
      price: 9.99,
      stripe_price_id: 'price_premium_bundle_all',
      includes: ['steuer', 'prognose', 'pdf']
    }
  },
  freeWithSubscription: ['vermietify_basic', 'vermietify_pro', 'vermietify_business']
};

// ════════════════════════════════════════════════════════════════════════════
// PREMIUM-ZUGRIFF PRÜFEN
// ════════════════════════════════════════════════════════════════════════════

export async function checkPremiumAccess(moduleId, calculationId = null) {
  try {
    const user = await base44.auth.me().catch(() => null);
    
    if (!user) {
      return { hasAccess: false, reason: 'not_logged_in' };
    }

    const response = await base44.functions.invoke('checkPremiumAccess', {
      moduleId: `premium_${moduleId}`,
      calculationId
    });

    return response.data;
  } catch (error) {
    console.error('Error checking premium access:', error);
    return { hasAccess: false, reason: 'error' };
  }
}

export async function unlockPremiumFeatures(calculationId) {
  try {
    const user = await base44.auth.me().catch(() => null);
    if (!user) return { steuer: false, prognose: false, pdf: false };

    const [steuerAccess, prognoseAccess, pdfAccess] = await Promise.all([
      checkPremiumAccess('steuer', calculationId),
      checkPremiumAccess('prognose', calculationId),
      checkPremiumAccess('pdf', calculationId)
    ]);

    return {
      steuer: steuerAccess.hasAccess,
      prognose: prognoseAccess.hasAccess,
      pdf: pdfAccess.hasAccess
    };
  } catch (error) {
    console.error('Error unlocking premium features:', error);
    return { steuer: false, prognose: false, pdf: false };
  }
}

// ════════════════════════════════════════════════════════════════════════════
// MODULE KAUFEN
// ════════════════════════════════════════════════════════════════════════════

export async function purchasePremiumModule(moduleId, userEmail, calculationId, paymentMethod = 'stripe') {
  const module = PREMIUM_CONFIG.modules[moduleId];
  
  if (!module) {
    throw new Error(`Unknown module: ${moduleId}`);
  }

  try {
    // Für Stripe: Erstelle Checkout Session
    if (paymentMethod === 'stripe') {
      const response = await base44.functions.invoke('createToolCheckout', {
        priceId: module.stripe_price_id,
        moduleId: module.id,
        calculationId,
        customerEmail: userEmail,
        toolType: 'calc_rendite',
        successUrl: `${window.location.origin}/ToolResult?calc=${calculationId}&purchased=${moduleId}`,
        cancelUrl: `${window.location.origin}/ToolResult?calc=${calculationId}`
      });
      
      if (response.data.error) {
        throw new Error(response.data.error);
      }
      
      window.location.href = response.data.url;
    } 
    // Für PayPal: Redirect zu PayPal Checkout
    else if (paymentMethod === 'paypal') {
      const response = await base44.functions.invoke('createPayPalCheckout', {
        moduleId: module.id,
        price: module.price,
        calculationId,
        customerEmail: userEmail,
        successUrl: `${window.location.origin}/ToolResult?calc=${calculationId}&purchased=${moduleId}`,
        cancelUrl: `${window.location.origin}/ToolResult?calc=${calculationId}`
      });
      
      if (response.data.error) {
        throw new Error(response.data.error);
      }
      
      window.location.href = response.data.url;
    }
    // Für Klarna: Redirect zu Klarna Payment Link
    else if (paymentMethod === 'klarna') {
      const response = await base44.functions.invoke('createKlarnaCheckout', {
        moduleId: module.id,
        price: module.price,
        calculationId,
        customerEmail: userEmail,
        successUrl: `${window.location.origin}/ToolResult?calc=${calculationId}&purchased=${moduleId}`,
        cancelUrl: `${window.location.origin}/ToolResult?calc=${calculationId}`
      });
      
      if (response.data.error) {
        throw new Error(response.data.error);
      }
      
      window.location.href = response.data.url;
    }
    // Für SEPA: Zeige Bankdaten und speichere Pending Payment
    else if (paymentMethod === 'sepa') {
      const response = await base44.functions.invoke('createSEPAPayment', {
        moduleId: module.id,
        price: module.price,
        calculationId,
        customerEmail: userEmail
      });
      
      if (response.data.error) {
        throw new Error(response.data.error);
      }
      
      // Zeige SEPA-Daten Modal
      return response.data;
    }
  } catch (error) {
    console.error('Error purchasing module:', error);
    throw error;
  }
}

export async function purchaseBundle(userEmail, calculationId, paymentMethod = 'stripe') {
  return purchasePremiumModule('bundle', userEmail, calculationId, paymentMethod);
}

// ════════════════════════════════════════════════════════════════════════════
// HELPER
// ════════════════════════════════════════════════════════════════════════════

export function getPremiumModuleInfo(moduleId) {
  return PREMIUM_CONFIG.modules[moduleId];
}

export function getAllModules() {
  return PREMIUM_CONFIG.modules;
}

export function getBundlePrice() {
  return PREMIUM_CONFIG.modules.bundle.price;
}

export function getSavingsWithBundle() {
  const individual = 
    PREMIUM_CONFIG.modules.steuer.price + 
    PREMIUM_CONFIG.modules.prognose.price + 
    PREMIUM_CONFIG.modules.pdf.price;
  return individual - PREMIUM_CONFIG.modules.bundle.price;
}