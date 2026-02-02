import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Clock, Plus, Trash2, Edit2, Check, AlertCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const TRIGGER_TYPES = [
  { id: 'daily', label: '📅 Täglich', value: 'daily' },
  { id: 'weekly', label: '📆 Wöchentlich', value: 'weekly' },
  { id: 'monthly', label: '🗓️ Monatlich', value: 'monthly' },
  { id: 'event', label: '⚡ Bei Ereignis', value: 'event' }
];

const EVENT_TYPES = [
  { id: 'calculation_saved', label: 'Berechnung gespeichert' },
  { id: 'scenario_created', label: 'Szenario erstellt' },
  { id: 'watchlist_added', label: 'Zu Watchlist hinzugefügt' }
];

export default function PDFAutomationManager({ data, design, advancedSettings }) {
  const [automations, setAutomations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    triggerType: 'daily',
    eventType: 'calculation_saved',
    time: '09:00',
    dayOfWeek: 1,
    dayOfMonth: 1,
    emailTo: [],
    template: 'basic',
    enabled: true,
    retentionDays: 30
  });

  const [newEmail, setNewEmail] = useState('');

  useEffect(() => {
    loadAutomations();
  }, []);

  const loadAutomations = async () => {
    try {
      setLoading(true);
      const list = await base44.entities.PDFAutomation?.list?.() || [];
      setAutomations(list);
    } catch (err) {
      console.error('Error loading automations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAutomation = async () => {
    if (!formData.name || formData.emailTo.length === 0) {
      alert('❌ Name und mindestens eine E-Mail erforderlich');
      return;
    }

    try {
      if (editingId) {
        await base44.entities.PDFAutomation.update(editingId, {
          ...formData,
          design,
          advancedSettings
        });
        alert('✅ Automatisierung aktualisiert!');
      } else {
        await base44.entities.PDFAutomation.create({
          ...formData,
          design,
          advancedSettings,
          calculationData: data,
          status: 'active',
          nextRun: calculateNextRun(formData)
        });
        alert('✅ Automatisierung erstellt!');
      }
      resetForm();
      loadAutomations();
    } catch (err) {
      console.error('Error saving automation:', err);
      alert('❌ Fehler beim Speichern');
    }
  };

  const handleDeleteAutomation = async (id) => {
    if (!confirm('Sicher?')) return;
    try {
      await base44.entities.PDFAutomation.delete(id);
      loadAutomations();
      alert('✅ Gelöscht!');
    } catch (err) {
      console.error('Error deleting:', err);
    }
  };

  const handleEditAutomation = (automation) => {
    setFormData({
      name: automation.name,
      description: automation.description,
      triggerType: automation.triggerType,
      eventType: automation.eventType,
      time: automation.time,
      dayOfWeek: automation.dayOfWeek,
      dayOfMonth: automation.dayOfMonth,
      emailTo: automation.emailTo,
      template: automation.template,
      enabled: automation.enabled,
      retentionDays: automation.retentionDays
    });
    setEditingId(automation.id);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      triggerType: 'daily',
      eventType: 'calculation_saved',
      time: '09:00',
      dayOfWeek: 1,
      dayOfMonth: 1,
      emailTo: [],
      template: 'basic',
      enabled: true,
      retentionDays: 30
    });
    setEditingId(null);
    setShowForm(false);
    setNewEmail('');
  };

  const addEmail = () => {
    if (newEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      setFormData(prev => ({
        ...prev,
        emailTo: [...prev.emailTo, newEmail]
      }));
      setNewEmail('');
    }
  };

  const removeEmail = (email) => {
    setFormData(prev => ({
      ...prev,
      emailTo: prev.emailTo.filter(e => e !== email)
    }));
  };

  const calculateNextRun = (form) => {
    const now = new Date();
    let nextRun = new Date(now);

    if (form.triggerType === 'daily') {
      const [hours, mins] = form.time.split(':');
      nextRun.setHours(parseInt(hours), parseInt(mins), 0);
      if (nextRun <= now) nextRun.setDate(nextRun.getDate() + 1);
    } else if (form.triggerType === 'weekly') {
      nextRun.setDate(nextRun.getDate() + ((form.dayOfWeek + 7 - nextRun.getDay()) % 7));
      const [hours, mins] = form.time.split(':');
      nextRun.setHours(parseInt(hours), parseInt(mins), 0);
    } else if (form.triggerType === 'monthly') {
      nextRun.setDate(form.dayOfMonth);
      const [hours, mins] = form.time.split(':');
      nextRun.setHours(parseInt(hours), parseInt(mins), 0);
      if (nextRun <= now) nextRun.setMonth(nextRun.getMonth() + 1);
    }

    return nextRun;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Clock className="w-6 h-6" />
            PDF-Automatisierung
          </h2>
          <p className="text-gray-600 mt-1">Automatisch generierte Reports & PDFs</p>
        </div>
        {!showForm && (
          <Button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Neue Automatisierung
          </Button>
        )}
      </div>

      {/* Formular */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="glass">
            <CardHeader>
              <CardTitle>
                {editingId ? '✏️ Automatisierung bearbeiten' : '➕ Neue Automatisierung'}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Name & Beschreibung */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="z.B. Monatlicher Bericht"
                    className="w-full mt-2 px-3 py-2 border border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Beschreibung</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Optionale Beschreibung"
                    className="w-full mt-2 px-3 py-2 border border-gray-300 rounded"
                  />
                </div>
              </div>

              {/* Trigger-Typ */}
              <div>
                <label className="text-sm font-medium text-gray-700">Auslösetyp *</label>
                <div className="grid md:grid-cols-2 gap-2 mt-2">
                  {TRIGGER_TYPES.map(type => (
                    <button
                      key={type.id}
                      onClick={() =>
                        setFormData({
                          ...formData,
                          triggerType: type.value
                        })
                      }
                      className={`py-2 px-3 rounded border-2 transition ${
                        formData.triggerType === type.value
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-300'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Trigger-Spezifische Einstellungen */}
              {formData.triggerType === 'event' && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Ereignistyp</label>
                  <select
                    value={formData.eventType}
                    onChange={e => setFormData({ ...formData, eventType: e.target.value })}
                    className="w-full mt-2 px-3 py-2 border border-gray-300 rounded"
                  >
                    {EVENT_TYPES.map(event => (
                      <option key={event.id} value={event.id}>
                        {event.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {formData.triggerType !== 'event' && (
                <>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Uhrzeit</label>
                    <input
                      type="time"
                      value={formData.time}
                      onChange={e => setFormData({ ...formData, time: e.target.value })}
                      className="w-full mt-2 px-3 py-2 border border-gray-300 rounded"
                    />
                  </div>

                  {formData.triggerType === 'weekly' && (
                    <div>
                      <label className="text-sm font-medium text-gray-700">Wochentag</label>
                      <select
                        value={formData.dayOfWeek}
                        onChange={e =>
                          setFormData({ ...formData, dayOfWeek: parseInt(e.target.value) })
                        }
                        className="w-full mt-2 px-3 py-2 border border-gray-300 rounded"
                      >
                        {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((day, idx) => (
                          <option key={idx} value={idx + 1}>
                            {day}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {formData.triggerType === 'monthly' && (
                    <div>
                      <label className="text-sm font-medium text-gray-700">Monatstag</label>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={formData.dayOfMonth}
                        onChange={e =>
                          setFormData({ ...formData, dayOfMonth: parseInt(e.target.value) })
                        }
                        className="w-full mt-2 px-3 py-2 border border-gray-300 rounded"
                      />
                    </div>
                  )}
                </>
              )}

              {/* PDF-Template */}
              <div>
                <label className="text-sm font-medium text-gray-700">PDF-Template</label>
                <select
                  value={formData.template}
                  onChange={e => setFormData({ ...formData, template: e.target.value })}
                  className="w-full mt-2 px-3 py-2 border border-gray-300 rounded"
                >
                  <option value="basic">Basis-PDF</option>
                  <option value="visual">Premium mit Charts</option>
                  <option value="bank">Bank-Paket</option>
                </select>
              </div>

              {/* E-Mail-Empfänger */}
              <div>
                <label className="text-sm font-medium text-gray-700">
                  E-Mail-Empfänger * ({formData.emailTo.length})
                </label>
                <div className="flex gap-2 mt-2">
                  <input
                    type="email"
                    value={newEmail}
                    onChange={e => setNewEmail(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && addEmail()}
                    placeholder="E-Mail-Adresse"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded"
                  />
                  <Button onClick={addEmail} variant="outline">
                    +
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.emailTo.map(email => (
                    <div
                      key={email}
                      className="bg-indigo-100 text-indigo-900 px-3 py-1 rounded-full flex items-center gap-2"
                    >
                      {email}
                      <button
                        onClick={() => removeEmail(email)}
                        className="hover:text-indigo-600"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Aufbewahrung */}
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Aufbewahrung: {formData.retentionDays} Tage
                </label>
                <input
                  type="range"
                  min="7"
                  max="365"
                  step="7"
                  value={formData.retentionDays}
                  onChange={e =>
                    setFormData({ ...formData, retentionDays: parseInt(e.target.value) })
                  }
                  className="w-full mt-2"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-2 pt-4 border-t border-gray-200">
                <Button onClick={resetForm} variant="outline">
                  Abbrechen
                </Button>
                <Button
                  onClick={handleSaveAutomation}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  {editingId ? 'Aktualisieren' : 'Erstellen'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Automationen Liste */}
      {loading ? (
        <div className="text-center py-8 text-gray-500">Laden...</div>
      ) : automations.length === 0 ? (
        <Card className="glass">
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-8 h-8 mx-auto text-gray-400 mb-2" />
            <p className="text-gray-600">Keine Automatisierungen vorhanden</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {automations.map((auto, idx) => (
            <motion.div
              key={auto.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className={`glass ${!auto.enabled ? 'opacity-60' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">{auto.name}</h3>
                        {auto.enabled ? (
                          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                            ✓ Aktiv
                          </span>
                        ) : (
                          <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">
                            Inaktiv
                          </span>
                        )}
                      </div>
                      {auto.description && (
                        <p className="text-sm text-gray-600 mt-1">{auto.description}</p>
                      )}
                      <div className="flex gap-4 mt-2 text-sm text-gray-700">
                        <span>
                          🔔{' '}
                          {auto.triggerType === 'daily'
                            ? `Täglich um ${auto.time}`
                            : auto.triggerType === 'weekly'
                            ? `Wöchentlich (${auto.time})`
                            : auto.triggerType === 'monthly'
                            ? `Monatlich am ${auto.dayOfMonth}.`
                            : 'Bei Ereignis'}
                        </span>
                        <span>📧 {auto.emailTo.length} Empfänger</span>
                        <span>📄 {auto.template}-Template</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleEditAutomation(auto)}
                        size="icon"
                        variant="ghost"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleDeleteAutomation(auto.id)}
                        size="icon"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700"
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