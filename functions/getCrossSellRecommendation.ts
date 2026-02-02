import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Cross-Sell Konfiguration (inline für Backend)
const UPGRADE_PATHS = {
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
  },
  tools: {
    free: { next: 'premium', benefit: 'PDF-Export & Prognosen', price: '2,99' }
  }
};

const FEATURE_REQUIREMENTS = {
  datev_export: { app: 'vermietify', tier: 'pro' },
  banking_integration: { app: 'vermietify', addon: 'banking' },
  letterxpress: { app: 'vermietify', tier: 'basic' },
  schufa_check: { app: 'vermietify', addon: 'schufa' },
  dms: { app: 'vermietify', addon: 'dms' },
  pdf_export: { app: 'tools', tier: 'premium' },
  prognose: { app: 'tools', tier: 'premium' }
};

const TOOL_TO_APP_MAPPING = {
  calc_rendite: { app: 'vermietify', reason: 'Verwalte deine Immobilien professionell' },
  calc_nebenkosten: { app: 'vermietify', reason: 'Erstelle rechtssichere NK-Abrechnungen' },
  calc_cashflow: { app: 'vermietify', reason: 'Behalte deinen Cashflow im Blick' }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Auth prüfen (optional für Tools)
    let user = null;
    try {
      user = await base44.auth.me();
    } catch (e) {
      // Kein User - trotzdem weitermachen für anonyme Tool-Nutzer
    }

    const body = await req.json();
    const {
      event_type,
      event_data = {},
      current_page,
      source_app = 'tools',
      tool_id,
      force_check = false
    } = body;

    // ═══════════════════════════════════════════════════════════════════
    // 1. NUTZER-KONTEXT LADEN (wenn eingeloggt)
    // ═══════════════════════════════════════════════════════════════════
    
    let userContext = null;
    let recentCrossSells = [];
    
    if (user) {
      // UserContext laden
      const contexts = await base44.entities.UserContext.filter({ user_id: user.id });
      userContext = contexts[0] || null;
      
      // Letzte Cross-Sell Events laden
      const events = await base44.entities.CrossSellEvent.filter(
        { user_id: user.id },
        '-created_date',
        10
      );
      recentCrossSells = events;
      
      // Kürzlich dismissed?
      const recentlyDismissed = recentCrossSells.some(cs => 
        cs.dismissed && 
        new Date(cs.dismissed_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      );
      
      if (recentlyDismissed && !force_check) {
        return Response.json({ show_recommendation: false, reason: 'recently_dismissed' });
      }
    }

    // ═══════════════════════════════════════════════════════════════════
    // 2. REGEL-BASIERTE SCHNELL-CHECKS
    // ═══════════════════════════════════════════════════════════════════
    
    let recommendation = null;

    // LIMIT ERREICHT
    if (event_type === 'limit_reached') {
      const { limit_type, current, max } = event_data;
      const currentTier = userContext?.current_subscriptions?.find(s => s.app === source_app)?.tier || 'free';
      const upgrade = UPGRADE_PATHS[source_app]?.[currentTier];
      
      if (upgrade) {
        recommendation = {
          show_recommendation: true,
          recommendation: {
            type: 'upgrade',
            target: { app: source_app, tier: upgrade.next },
            priority: 'high',
            confidence: 0.95
          },
          messaging: {
            headline: `Du hast das Limit erreicht`,
            body: `Mit ${capitalize(source_app)} ${capitalize(upgrade.next)} erhältst du ${upgrade.benefit} – für nur ${upgrade.price}€/Monat.`,
            cta_text: `Upgrade auf ${capitalize(upgrade.next)}`,
            cta_url: `/billing?upgrade=${upgrade.next}&ref=limit_${limit_type}`,
            dismiss_text: 'Später',
            icon: '🚀'
          },
          timing: { show_immediately: true },
          placement: { location: 'modal', page: current_page }
        };
      }
    }

    // FEATURE BLOCKIERT
    if (event_type === 'feature_blocked') {
      const { feature } = event_data;
      const req = FEATURE_REQUIREMENTS[feature];
      
      if (req) {
        const isAddon = !!req.addon;
        recommendation = {
          show_recommendation: true,
          recommendation: {
            type: isAddon ? 'addon' : 'upgrade',
            target: req,
            priority: 'high',
            confidence: 0.9
          },
          messaging: {
            headline: isAddon ? `${capitalize(req.addon)} aktivieren` : `Feature freischalten`,
            body: `Diese Funktion ist ${isAddon ? `im ${req.addon}-Modul` : `ab ${capitalize(req.tier)}`} verfügbar.`,
            cta_text: isAddon ? 'Modul aktivieren' : `Upgrade auf ${capitalize(req.tier)}`,
            cta_url: `/billing?${isAddon ? `addon=${req.addon}` : `upgrade=${req.tier}`}&ref=feature_${feature}`,
            dismiss_text: 'Nicht jetzt',
            icon: isAddon ? '🔌' : '⭐'
          },
          timing: { show_immediately: true },
          placement: { location: 'modal', page: current_page }
        };
      }
    }

    // TOOL VERWENDET → APP EMPFEHLEN
    if (event_type === 'tool_completed' && tool_id) {
      const appMapping = TOOL_TO_APP_MAPPING[tool_id];
      
      if (appMapping) {
        // Prüfen ob User schon die App nutzt
        const alreadyHasApp = userContext?.current_subscriptions?.some(s => s.app === appMapping.app);
        
        if (!alreadyHasApp) {
          recommendation = {
            show_recommendation: true,
            recommendation: {
              type: 'cross_app',
              target: { app: appMapping.app, tier: 'free' },
              priority: 'medium',
              confidence: 0.75
            },
            messaging: {
              headline: 'Deine Immobilien professionell verwalten',
              body: `${appMapping.reason} – mit ${capitalize(appMapping.app)}. Starte kostenlos.`,
              cta_text: `${capitalize(appMapping.app)} entdecken`,
              cta_url: `https://${appMapping.app}.de?ref=tool_${tool_id}`,
              dismiss_text: 'Nur der Rechner reicht',
              icon: '🚀'
            },
            timing: { show_immediately: false, delay_seconds: 3 },
            placement: { location: 'inline', page: current_page }
          };
        }
      }
    }

    // TOOL PREMIUM UPSELL
    if (event_type === 'premium_feature_clicked' && source_app === 'tools') {
      recommendation = {
        show_recommendation: true,
        recommendation: {
          type: 'upgrade',
          target: { app: 'tools', tier: 'premium' },
          priority: 'high',
          confidence: 0.85
        },
        messaging: {
          headline: 'Premium-Feature freischalten',
          body: 'Mit Premium erhältst du PDF-Export, 10-Jahres-Prognose und Szenario-Vergleiche – einmalig 2,99€.',
          cta_text: 'Premium freischalten',
          cta_url: `/billing?product=tool_premium&tool=${tool_id}`,
          dismiss_text: 'Basis reicht',
          icon: '✨'
        },
        timing: { show_immediately: true },
        placement: { location: 'modal', page: current_page }
      };
    }

    // SAISONALE EMPFEHLUNG
    if (event_type === 'page_view' && !recommendation) {
      const month = new Date().getMonth() + 1;
      
      // März-Mai: NK-Abrechnung
      if (month >= 3 && month <= 5 && source_app === 'vermietify') {
        const currentTier = userContext?.current_subscriptions?.find(s => s.app === 'vermietify')?.tier || 'free';
        
        if (currentTier === 'free' || currentTier === 'basic') {
          const weeksLeft = Math.max(0, Math.floor((new Date(new Date().getFullYear(), 11, 31) - new Date()) / (7 * 24 * 60 * 60 * 1000)));
          
          recommendation = {
            show_recommendation: true,
            recommendation: {
              type: 'upgrade',
              target: { app: 'vermietify', tier: 'pro' },
              priority: 'medium',
              confidence: 0.7
            },
            messaging: {
              headline: `NK-Abrechnung fällig`,
              body: 'Die Abrechnungsfrist endet bald. Mit Pro erstellst du rechtssichere Abrechnungen in 10 Minuten.',
              cta_text: 'Jetzt vorbereiten',
              cta_url: '/billing?upgrade=pro&ref=seasonal_nk',
              dismiss_text: 'Hab noch Zeit',
              icon: '⏰'
            },
            timing: { show_immediately: false, delay_seconds: 10 },
            placement: { location: 'banner', page: current_page }
          };
        }
      }
    }

    // ═══════════════════════════════════════════════════════════════════
    // 3. KEINE EMPFEHLUNG
    // ═══════════════════════════════════════════════════════════════════
    
    if (!recommendation) {
      return Response.json({ show_recommendation: false });
    }

    // ═══════════════════════════════════════════════════════════════════
    // 4. EVENT SPEICHERN
    // ═══════════════════════════════════════════════════════════════════
    
    const eventData = {
      user_id: user?.id || 'anonymous',
      recommendation_type: recommendation.recommendation.type,
      target_app: recommendation.recommendation.target.app,
      target_tier: recommendation.recommendation.target.tier,
      target_addon: recommendation.recommendation.target.addon,
      trigger_event: event_type,
      trigger_page: current_page,
      source_app: source_app,
      messaging: recommendation.messaging,
      placement: recommendation.placement.location,
      shown_at: new Date().toISOString(),
      clicked: false,
      dismissed: false,
      converted: false
    };

    const savedEvent = await base44.entities.CrossSellEvent.create(eventData);

    // ═══════════════════════════════════════════════════════════════════
    // 5. RESPONSE
    // ═══════════════════════════════════════════════════════════════════
    
    return Response.json({
      ...recommendation,
      event_id: savedEvent.id,
      tracking: {
        click_endpoint: 'trackCrossSellEvent',
        dismiss_endpoint: 'trackCrossSellEvent'
      }
    });

  } catch (error) {
    console.error('CrossSell Error:', error);
    return Response.json({ show_recommendation: false, error: error.message }, { status: 500 });
  }
});

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}