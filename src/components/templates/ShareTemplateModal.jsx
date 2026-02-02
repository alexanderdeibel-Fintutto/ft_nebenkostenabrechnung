import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { X, Mail, Users, Plus, Trash2 } from 'lucide-react';

export default function ShareTemplateModal({ template, onClose }) {
  const [email, setEmail] = useState('');
  const [sharedWith, setSharedWith] = useState(template.shared_with || []);
  const [saving, setSaving] = useState(false);

  const handleAddEmail = () => {
    if (!email.trim()) return;
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Bitte gib eine gültige E-Mail-Adresse ein');
      return;
    }

    if (sharedWith.includes(email.trim())) {
      alert('Diese E-Mail wurde bereits hinzugefügt');
      return;
    }

    setSharedWith([...sharedWith, email.trim()]);
    setEmail('');
  };

  const handleRemoveEmail = (emailToRemove) => {
    setSharedWith(sharedWith.filter(e => e !== emailToRemove));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.entities.ScenarioTemplate.update(template.id, {
        shared_with: sharedWith
      });

      // Create notifications
      for (const recipientEmail of sharedWith) {
        if (!template.shared_with?.includes(recipientEmail)) {
          await base44.entities.Notification.create({
            user_email: recipientEmail,
            type: 'scenario_shared',
            title: 'Vorlage geteilt',
            message: `Die Vorlage "${template.name}" wurde mit dir geteilt`,
            from_user_email: template.created_by
          });
        }
      }

      alert('✅ Vorlage erfolgreich geteilt!');
      onClose();
    } catch (error) {
      console.error('Error sharing template:', error);
      alert('Fehler beim Teilen');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="bg-white rounded-xl p-6 max-w-lg w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-semibold text-gray-900">Vorlage teilen</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-gray-50 rounded-lg p-3 mb-4">
          <p className="font-medium text-gray-900">{template.name}</p>
          <p className="text-sm text-gray-600">{template.description}</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mit Teammitgliedern teilen
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddEmail()}
                  placeholder="kollege@firma.de"
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <Button onClick={handleAddEmail} variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {sharedWith.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Geteilt mit ({sharedWith.length})
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {sharedWith.map(email => (
                  <div
                    key={email}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                  >
                    <span className="text-sm text-gray-700">{email}</span>
                    <button
                      onClick={() => handleRemoveEmail(email)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              💡 Tipp: Markiere die Vorlage als "öffentlich", damit alle Teammitglieder sie sehen können.
            </p>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <Button onClick={onClose} variant="outline" className="flex-1">
            Abbrechen
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
          >
            {saving ? 'Speichere...' : 'Teilen'}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}