# FT_TEMPLATE - Anleitung für neue Apps

## Schnellstart (5 Minuten)

1. **Template kopieren** in Base44 → "FT_NEUE_APP"

2. **config/appConfig.js anpassen:**
   - `id`: 'meine_app'
   - `name`: 'FT_MEINE_APP'
   - `displayName`: 'Meine App'
   - `shortName`: 'MeineApp'
   - `description`: 'Beschreibung...'
   - `tagline`: 'Untertitel...'
   - `urls.base`: 'https://meineapp.de'
   - `urls.marketing`: 'https://meineapp.de'
   - `branding.colors`: Farben anpassen
   - `branding.logo`: Logo-Pfade anpassen
   - `seo`: SEO-Daten anpassen
   - `tiers`: Preise & Limits anpassen
   - `ecosystem.syncTargets`: Ziel-Apps für Sync
   - `ecosystem.crossSellTargets`: Cross-Sell-Ziele
   - `features`: App-Features aktivieren/deaktivieren
   - `navigation`: Menüpunkte anpassen

3. **Stripe-Produkte erstellen** und Price-IDs eintragen in `tiers.*.stripePrices`

4. **App-spezifische Seiten erstellen:**
   - Dashboard ersetzen mit echtem Dashboard
   - Tool/Feature-Seiten erstellen
   - Home-Page individualisieren (optional)

5. **Entities erstellen** für app-spezifische Daten

6. **Functions erstellen** für app-spezifische Backend-Logik

7. **Testen & Go-Live!**

## Checkliste neue App

### Basis-Konfiguration
- [ ] appConfig.js komplett durchgegangen
- [ ] App-ID eindeutig gesetzt
- [ ] URLs angepasst
- [ ] Beschreibungen angepasst

### Branding
- [ ] Logo/Favicon ersetzt (oder Pfade angepasst)
- [ ] Farben definiert
- [ ] SEO-Daten angepasst

### Payment & Premium
- [ ] Stripe-Produkte erstellt
- [ ] Price-IDs in appConfig eingetragen
- [ ] Tier-Limits definiert
- [ ] Features pro Tier festgelegt

### Rechtliches
- [ ] AGB angepasst (pages/AGB.js)
- [ ] Datenschutz angepasst (pages/Datenschutz.js)
- [ ] Impressum angepasst (pages/Impressum.js)
- [ ] Kontaktdaten aktualisiert

### App-Funktionalität
- [ ] Dashboard-Seite mit echtem Inhalt ersetzt
- [ ] App-spezifische Entities definiert
- [ ] App-spezifische Pages erstellt
- [ ] App-spezifische Components erstellt
- [ ] App-spezifische Functions erstellt (falls nötig)

### Integration
- [ ] Cross-Sell-Targets definiert
- [ ] Sync-Targets definiert (falls relevant)
- [ ] Navigation angepasst

### Testing
- [ ] Registrierung getestet
- [ ] Login getestet
- [ ] Payment-Flow getestet (Stripe Checkout)
- [ ] Premium-Features getestet
- [ ] Cross-Sell-Anzeigen getestet
- [ ] Mobile-Ansicht getestet

## Was NICHT geändert werden muss

Diese Dateien sind universell und sollten NICHT angepasst werden:

### Services
- `components/services/*` - Supabase, Stripe, Auth, etc.
- Alles was mit Cross-App-Sync zu tun hat

### Hooks
- `components/hooks/useAuth.js`
- `components/hooks/usePremiumAccess.js`
- `components/hooks/useI18n.js`
- `components/hooks/useDocuments.js`
- etc.

### Universal Components
- `components/ui/*` - Shadcn Components
- `components/crossSell/*` - Cross-Sell-System
- `components/premium/*` - Premium-System
- `components/integrations/stripe/*` - Stripe-Integration
- `components/collaboration/*` - Notifications, etc.
- `components/analytics/*` - Tracking
- `components/onboarding/*` - Onboarding-Flow
- `components/gamification/*` - Progress-Tracking
- `components/help/*` - Help-System

### Universal Functions
- `functions/stripeWebhookHandler.js`
- `functions/createStripeCheckout.js`
- `functions/syncDocument.js`
- `functions/syncUserWithSupabase.js`
- `functions/sendEmailTemplates.js`
- etc.

### Layout & Globals
- `Layout.js` - Nur wenn nötig minimal anpassen
- `globals.css` - Universal Styles
- `pages.config.js` - Wird automatisch generiert

## Häufige Anpassungen

### Logo ändern
```javascript
// In appConfig.js
branding: {
  logo: '/assets/meine-app-logo.svg',
  logoAlt: '/assets/meine-app-logo-white.svg',
  favicon: '/assets/meine-app-favicon.ico',
}
```

### Farben ändern
```javascript
// In appConfig.js
branding: {
  colors: {
    primary: '#1E40AF',    // Deine Hauptfarbe
    secondary: '#7C3AED',  // Deine Sekundärfarbe
    accent: '#F59E0B',     // Akzentfarbe
  }
}
```

### Tier-Preise ändern
```javascript
// In appConfig.js
tiers: {
  basic: {
    price: { monthly: 9.99, yearly: 99.90 },
    stripePrices: {
      monthly: 'price_1234567890',  // Von Stripe Dashboard
      yearly: 'price_0987654321'
    }
  }
}
```

## Best Practices

1. **Immer zuerst appConfig.js anpassen** - Zentrale Stelle für alle Einstellungen

2. **Kleine, fokussierte Components** - Nicht alles in eine Datei packen

3. **Entities gut durchdenken** - Später schwer zu ändern

4. **Cross-Sell strategisch nutzen** - Überlege wo es Sinn macht

5. **Premium-Features klar abgrenzen** - Was ist free, was ist premium?

6. **Testing nicht vergessen** - Besonders Payment-Flow!

7. **Mobile First** - Immer auch auf Mobile testen

## Support

Bei Fragen oder Problemen:
- Dokumentation: https://docs.base44.com
- Support: support@fintutto.de

## Viel Erfolg mit deiner neuen App! 🚀