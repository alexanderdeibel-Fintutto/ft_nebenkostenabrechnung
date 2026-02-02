import React, { useCallback } from 'react';
import { AlertCircle, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Share-spezifische Error-Behandlung
 * Graceful Degradation bei Supabase-Fehlern
 */
export default function ShareErrorHandler({ error, onRetry, onDismiss }) {
  const [expanded, setExpanded] = React.useState(false);

  if (!error) return null;

  // Fehler-Kategorisierung
  const getErrorInfo = (err) => {
    const msg = err?.message || String(err);
    
    if (msg.includes('network') || msg.includes('connection')) {
      return {
        type: 'network',
        title: '🌐 Verbindungsfehler',
        message: 'Bitte überprüfe deine Internetverbindung',
        recoverable: true
      };
    }
    
    if (msg.includes('unauthorized') || msg.includes('forbidden')) {
      return {
        type: 'auth',
        title: '🔒 Zugriff verweigert',
        message: 'Du hast keine Berechtigung für diese Aktion',
        recoverable: false
      };
    }
    
    if (msg.includes('not found') || msg.includes('404')) {
      return {
        type: 'notfound',
        title: '❌ Nicht gefunden',
        message: 'Das Dokument oder die Freigabe existiert nicht mehr',
        recoverable: false
      };
    }
    
    if (msg.includes('timeout')) {
      return {
        type: 'timeout',
        title: '⏱️ Zeitüberschreitung',
        message: 'Die Anfrage hat zu lange gedauert',
        recoverable: true
      };
    }
    
    return {
      type: 'generic',
      title: '⚠️ Fehler',
      message: msg || 'Ein unbekannter Fehler ist aufgetreten',
      recoverable: true
    };
  };

  const errorInfo = getErrorInfo(error);

  return (
    <Card className="border-red-200 bg-red-50">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <CardTitle className="text-sm text-red-900">{errorInfo.title}</CardTitle>
              <p className="text-xs text-red-700 mt-1">{errorInfo.message}</p>
            </div>
          </div>

          {/* Expand Details Button */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-red-700 hover:text-red-900 transition-colors flex-shrink-0"
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>
      </CardHeader>

      {/* Erweiterte Fehlerdetails */}
      {expanded && (
        <CardContent className="pt-2 border-t border-red-200">
          <div className="bg-white p-3 rounded text-xs font-mono text-red-600 overflow-auto max-h-32">
            {String(error)}
          </div>
        </CardContent>
      )}

      {/* Actions */}
      <div className="px-6 py-3 border-t border-red-200 flex flex-col sm:flex-row gap-2">
        {errorInfo.recoverable && onRetry && (
          <Button
            size="sm"
            variant="destructive"
            onClick={onRetry}
            className="gap-2 text-xs sm:text-sm"
          >
            <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4" />
            Erneut versuchen
          </Button>
        )}

        {onDismiss && (
          <Button
            size="sm"
            variant="outline"
            onClick={onDismiss}
            className="text-xs sm:text-sm"
          >
            Schließen
          </Button>
        )}

        {!errorInfo.recoverable && (
          <p className="text-xs text-red-700 italic">
            Bitte kontaktiere den Support, wenn das Problem weiterhin besteht.
          </p>
        )}
      </div>
    </Card>
  );
}

/**
 * Wrapper für Error States mit Fallback UI
 */
export function ShareErrorFallback({ message = 'Shares konnten nicht geladen werden' }) {
  return (
    <Card className="border-amber-200 bg-amber-50">
      <CardContent className="pt-6">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-900">Eingeschränkte Funktionalität</p>
            <p className="text-xs text-amber-700 mt-1">{message}</p>
            <p className="text-xs text-amber-600 mt-2">
              Die meisten Funktionen sind noch verfügbar. Die Share-Verwaltung funktioniert möglicherweise nicht optimal.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}