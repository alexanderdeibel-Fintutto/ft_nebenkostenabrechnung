# FinTuttO Cross-App Integration API

Dokumentation für die Cross-App Integration zwischen FinTuttO Apps (Mietrendite Rechner, Vermietify, Hausmeister Pro, Steuerberater Connect).

## Übersicht

Die Cross-App Integration ermöglicht:
- **Dokumenten-Sharing**: Teile berechnete Szenarien zwischen Apps
- **Daten-Synchronisierung**: Automatische Sync von relevanten Daten
- **Realtime-Updates**: Live-Benachrichtigungen bei Datenänderungen
- **User-Kontext**: Zentraler Zugriff auf alle App-Daten des Nutzers

---

## Backend-Funktionen

### 1. getUserContextAcrossApps
Lade kompletten User-Kontext über alle Apps hinweg.

### 2. syncDocumentToApp
Synchronisiere einzelnes Dokument mit Retry-Mechanismus.

### 3. bulkSyncDocuments
Batch-Synchronisierung von mehreren Dokumenten zu Apps.

### 4. listSharedDocuments
Liste alle geteilten Dokumente auf.

### 5. revokeDocumentShare
Widerrufe Zugriff auf Dokument.

### 6. validateCrossAppAccess
Validiere ob User Zugriff hat.

### 7. trackCrossAppActivity
Tracke Cross-App Aktivitäten.

### 8. exportDocumentForApp
Exportiere Dokument in App-spezifisches Format.

### 9. webhookReceiver
Empfange Webhooks von anderen Apps (mit HMAC-Signatur-Verifikation).

### 10. setupCrossAppTables
Admin-only: Erstelle alle erforderlichen Supabase-Tabellen.

---

## Frontend-Komponenten

### CrossAppDocumentViewer
Zeige geteilte Dokumente von anderen Apps an.

### CrossAppSyncPanel
UI für Batch-Synchronisierung mit Multi-App-Auswahl.

### DocumentAccessManager
Verwalte Zugriff auf deine Dokumente.

### SyncHistoryPanel
Zeige Sync-Verlauf mit Live-Status-Updates.

---

## Frontend-Services

### crossAppIntegration.js
Zentrale Service-Koordination.

### crossAppRealtimeSync.js
Realtime-Subscriptions via Supabase.

### crossAppDataSchema.js
Standardisiertes Datenformat & Transformer.

### cacheManager.js
Performance-Optimierung mit Cache.

---

## Datenbank-Tabellen

1. **document_shares** - Freigaben zwischen Apps
2. **document_syncs** - Sync-Verlauf mit Status
3. **cross_app_activities** - Activity-Log
4. **document_exports** - Export-Verlauf
5. **bulk_operations_log** - Batch-Operationen

Alle Tabellen mit:
- Row Level Security (RLS)
- Optimierten Indizes
- Realtime-Subscriptions

---

## Fehlerbehandlung

- **Retry-Mechanismus**: 3x mit exponential backoff
- **Error-Tracking**: Alle Fehler in `document_syncs`
- **HMAC-Signatur**: Webhook-Sicherheit mit Constant-Time-Vergleich
- **Detailed Logging**: Error-Messages für Debugging

---

## Performance

- **Query Cache**: 30-60 Minute Caching für Dokumente
- **Pagination**: Große Result-Sets automatisch paginiert
- **Batch-Operationen**: Optimierte Bulk-Insert/Updates
- **Lazy Loading**: Subscriptions nur bei Bedarf

---

## Sicherheit

- **RLS-Policies**: User dürfen nur ihre eigenen Daten sehen
- **HMAC-Signatur**: Webhook-Authentifizierung
- **Constant-Time-Vergleich**: Schutz vor Timing-Attacks
- **Access-Level-Kontrolle**: view/comment/edit Granularität