import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

const alertTypeLabels = {
  'rendite_target': '📊 Rendite-Ziel',
  'market_change': '📈 Marktveränderung',
  'interest_rate': '💹 Zinssatz',
  'watchlist_price': '💰 Watchlist Preis',
  'custom': '⚙️ Benutzerdefiniert'
};

const alertTypeColors = {
  'rendite_target': 'bg-blue-100 text-blue-800',
  'market_change': 'bg-purple-100 text-purple-800',
  'interest_rate': 'bg-orange-100 text-orange-800',
  'watchlist_price': 'bg-green-100 text-green-800',
  'custom': 'bg-gray-100 text-gray-800'
};

export default function SmartAlertManager() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'rendite_target',
    title: '',
    description: '',
    targetMetric: 'bruttoRendite',
    targetValue: 5,
    condition: 'above'
  });

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('getSmartAlerts', {
        activeOnly: false,
        limit: 50
      });

      if (response.data.success) {
        setAlerts(response.data.alerts);
      }
    } catch (err) {
      console.error('Load alerts error:', err);
      toast.error('Fehler beim Laden der Alerts');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    try {
      const response = await base44.functions.invoke('createSmartAlert', {
        type: formData.type,
        title: formData.title,
        description: formData.description,
        targetMetric: formData.targetMetric,
        targetValue: parseFloat(formData.targetValue),
        condition: formData.condition
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setFormData({
          type: 'rendite_target',
          title: '',
          description: '',
          targetMetric: 'bruttoRendite',
          targetValue: 5,
          condition: 'above'
        });
        setShowForm(false);
        loadAlerts();
      }
    } catch (err) {
      console.error('Create error:', err);
      toast.error('Fehler beim Erstellen des Alerts');
    }
  };

  const handleToggleAlert = async (id, currentState) => {
    try {
      const response = await base44.functions.invoke('updateSmartAlert', {
        id,
        isActive: !currentState
      });

      if (response.data.success) {
        loadAlerts();
      }
    } catch (err) {
      console.error('Toggle error:', err);
      toast.error('Fehler beim Aktualisieren');
    }
  };

  const handleDeleteAlert = async (id) => {
    if (!confirm('Alert wirklich löschen?')) return;
    try {
      await base44.entities.SmartAlert.delete(id);
      toast.success('✅ Alert gelöscht');
      loadAlerts();
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header mit Button */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Bell className="w-6 h-6 text-indigo-600" />
          Smart Alerts
        </h2>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
        >
          <Plus className="w-4 h-4" />
          Neuer Alert
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6 border border-indigo-200"
        >
          <form onSubmit={handleCreateAlert} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1">
                  Alert-Typ
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  {Object.entries(alertTypeLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1">
                  Metrik
                </label>
                <select
                  value={formData.targetMetric}
                  onChange={(e) => setFormData({ ...formData, targetMetric: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="bruttoRendite">Brutto-Rendite (%)</option>
                  <option value="nettoRendite">Netto-Rendite (%)</option>
                  <option value="kaufpreis">Kaufpreis (€)</option>
                  <option value="cashflowMonatlich">Cashflow/Monat (€)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1">
                  Bedingung
                </label>
                <select
                  value={formData.condition}
                  onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="above">Über</option>
                  <option value="below">Unter</option>
                  <option value="equals">Gleich</option>
                  <option value="changed_by">Verändert um %</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1">
                  Wert
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.targetValue}
                  onChange={(e) => setFormData({ ...formData, targetValue: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-1">
                Alert-Titel
              </label>
              <input
                type="text"
                placeholder="z.B. Rendite über 6%"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-1">
                Beschreibung (optional)
              </label>
              <textarea
                placeholder="Zusätzliche Details..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 min-h-[80px]"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                onClick={() => setShowForm(false)}
                variant="outline"
              >
                Abbrechen
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
              >
                Alert erstellen
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Alerts Liste */}
      {loading ? (
        <div className="text-center py-8 text-gray-600">⏳ Lade Alerts...</div>
      ) : alerts.length === 0 ? (
        <Card className="glass">
          <CardContent className="p-12 text-center">
            <div className="text-5xl mb-4">🔔</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Keine Alerts</h3>
            <p className="text-gray-600">Erstelle deinen ersten Alert um benachrichtigungen zu erhalten</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert, idx) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className={`glass ${!alert.isActive ? 'opacity-60' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    {/* Left: Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className={alertTypeColors[alert.type]}>
                          {alertTypeLabels[alert.type]}
                        </Badge>
                        {!alert.isActive && (
                          <Badge variant="outline" className="text-gray-600">Inaktiv</Badge>
                        )}
                      </div>

                      <h4 className="font-bold text-gray-900 mb-1">{alert.title}</h4>
                      {alert.description && (
                        <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                      )}

                      <div className="flex gap-4 text-xs text-gray-500">
                        <span>📊 {alert.targetMetric}</span>
                        <span>
                          {alert.condition === 'above' ? '↑' : alert.condition === 'below' ? '↓' : '='} {alert.targetValue}
                        </span>
                        {alert.triggeredCount > 0 && (
                          <span>🔔 Ausgelöst {alert.triggeredCount}x</span>
                        )}
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleToggleAlert(alert.id, alert.isActive)}
                        className={`px-3 py-1 rounded-lg font-medium transition-all whitespace-nowrap ${
                          alert.isActive
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {alert.isActive ? '✅ Aktiv' : '⏸️ Inaktiv'}
                      </button>
                      <Button
                        onClick={() => handleDeleteAlert(alert.id)}
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}