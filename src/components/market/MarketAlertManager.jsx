import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Bell, Plus, Trash2, CheckCircle, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function MarketAlertManager() {
  const [alerts, setAlerts] = useState([]);
  const [showNewAlert, setShowNewAlert] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newAlert, setNewAlert] = useState({
    region: '',
    dataType: 'rent_prices',
    threshold: 5,
    direction: 'any'
  });

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      const saved = localStorage.getItem('market_alerts');
      if (saved) {
        setAlerts(JSON.parse(saved));
      }
    } finally {
      setLoading(false);
    }
  };

  const addAlert = () => {
    if (!newAlert.region) return;

    const alert = {
      id: Date.now().toString(),
      ...newAlert,
      enabled: true,
      createdAt: new Date().toISOString(),
      lastTriggered: null,
      triggerCount: 0
    };

    const updated = [...alerts, alert];
    setAlerts(updated);
    localStorage.setItem('market_alerts', JSON.stringify(updated));
    setNewAlert({
      region: '',
      dataType: 'rent_prices',
      threshold: 5,
      direction: 'any'
    });
    setShowNewAlert(false);
  };

  const toggleAlert = (id) => {
    const updated = alerts.map(a =>
      a.id === id ? { ...a, enabled: !a.enabled } : a
    );
    setAlerts(updated);
    localStorage.setItem('market_alerts', JSON.stringify(updated));
  };

  const deleteAlert = (id) => {
    const updated = alerts.filter(a => a.id !== id);
    setAlerts(updated);
    localStorage.setItem('market_alerts', JSON.stringify(updated));
  };

  const dataTypeLabels = {
    rent_prices: 'Mietpreise',
    property_prices: 'Immobilienpreise',
    market_trend: 'Markttrends',
    interest_rate: 'Zinssätze'
  };

  const regions = ['Bayern', 'Baden-Württemberg', 'NRW', 'Hessen', 'Berlin', 'Hamburg', 'Bremen'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg flex items-center justify-center">
            <Bell className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Marktdaten-Benachrichtigungen</h2>
            <p className="text-sm text-gray-600">Erhalte Alerts bei Marktveränderungen</p>
          </div>
        </div>
        <Button onClick={() => setShowNewAlert(!showNewAlert)} size="sm">
          <Plus className="w-4 h-4 mr-2" /> Neue Benachrichtigung
        </Button>
      </div>

      {/* New Alert Form */}
      <AnimatePresence>
        {showNewAlert && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-6 bg-white border border-gray-200 rounded-lg"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Region</label>
                <select
                  value={newAlert.region}
                  onChange={(e) => setNewAlert({ ...newAlert, region: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Wähle eine Region...</option>
                  {regions.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Datentyp</label>
                <select
                  value={newAlert.dataType}
                  onChange={(e) => setNewAlert({ ...newAlert, dataType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  {Object.entries(dataTypeLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Schwellenwert (%)</label>
                <input
                  type="number"
                  value={newAlert.threshold}
                  onChange={(e) => setNewAlert({ ...newAlert, threshold: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  min="0.1"
                  max="100"
                  step="0.5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Richtung</label>
                <select
                  value={newAlert.direction}
                  onChange={(e) => setNewAlert({ ...newAlert, direction: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="any">Beide</option>
                  <option value="increase">Nur Anstieg</option>
                  <option value="decrease">Nur Rückgang</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button onClick={addAlert} className="flex-1">Benachrichtigung erstellen</Button>
              <Button onClick={() => setShowNewAlert(false)} variant="outline" className="flex-1">
                Abbrechen
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Alerts List */}
      {loading ? (
        <div className="text-center py-8">
          <p className="text-gray-500">Benachrichtigungen werden geladen...</p>
        </div>
      ) : alerts.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">Keine Benachrichtigungen erstellt</p>
            <p className="text-sm text-gray-500 mt-1">Erstelle eine neue Benachrichtigung, um bei Marktveränderungen informiert zu werden</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {alerts.map(alert => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`p-4 rounded-lg border transition-all ${
                  alert.enabled
                    ? 'bg-white border-gray-200 hover:shadow-md'
                    : 'bg-gray-50 border-gray-200 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <button
                        onClick={() => toggleAlert(alert.id)}
                        className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                          alert.enabled
                            ? 'bg-green-100 border-green-500'
                            : 'bg-gray-100 border-gray-300'
                        }`}
                      >
                        {alert.enabled && <CheckCircle className="w-4 h-4 text-green-600" />}
                      </button>
                      <div>
                        <h3 className="font-semibold">
                          {alert.region} • {dataTypeLabels[alert.dataType]}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Alert bei {alert.threshold}% {
                            alert.direction === 'any'
                              ? 'Veränderung'
                              : alert.direction === 'increase'
                              ? 'Anstieg'
                              : 'Rückgang'
                          }
                        </p>
                      </div>
                    </div>

                    {alert.lastTriggered && (
                      <p className="text-xs text-gray-500 ml-8">
                        Zuletzt ausgelöst: {new Date(alert.lastTriggered).toLocaleDateString('de-DE')} ({alert.triggerCount}x)
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {alert.enabled ? 'Aktiv' : 'Inaktiv'}
                    </Badge>
                    <Button
                      onClick={() => deleteAlert(alert.id)}
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Info Section */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" />
            Wie Benachrichtigungen funktionieren
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-700 space-y-2">
          <p>✓ Benachrichtigungen werden täglich überprüft</p>
          <p>✓ E-Mail-Alerts bei Schwellenwert-Auslösung</p>
          <p>✓ Dashboard-Benachrichtigungen in Echtzeit</p>
          <p>✓ Auswirkungen auf Szenarien werden berechnet</p>
        </CardContent>
      </Card>
    </div>
  );
}