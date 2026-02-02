import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Save, Plus, Trash2, Share2, Lock } from 'lucide-react';

const CATEGORIES = [
  'wohnung',
  'haus',
  'gewerbe',
  'neubau',
  'bestand',
  'sanierung',
  'custom'
];

export default function CreateTemplateFromScenario({ scenario, onClose, onSave }) {
  const [name, setName] = useState(scenario.title + ' - Vorlage');
  const [description, setDescription] = useState(scenario.description || '');
  const [category, setCategory] = useState('custom');
  const [tags, setTags] = useState(scenario.tags || []);
  const [newTag, setNewTag] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [isDefault, setIsDefault] = useState(false);
  const [checklist, setChecklist] = useState([
    { text: 'Exposé prüfen', completed: false },
    { text: 'Besichtigung vereinbaren', completed: false },
    { text: 'Finanzierung klären', completed: false }
  ]);
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleAddChecklistItem = () => {
    if (newChecklistItem.trim()) {
      setChecklist([...checklist, { text: newChecklistItem.trim(), completed: false }]);
      setNewChecklistItem('');
    }
  };

  const handleRemoveChecklistItem = (index) => {
    setChecklist(checklist.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Bitte gib einen Namen ein');
      return;
    }

    setSaving(true);
    try {
      const template = await base44.entities.ScenarioTemplate.create({
        name: name.trim(),
        description: description.trim(),
        category,
        template_data: scenario.inputs,
        is_public: isPublic,
        is_default: isDefault,
        usage_count: 0,
        tags,
        checklist,
        comments: [],
        version: 1
      });

      if (onSave) onSave(template);
      onClose();
    } catch (error) {
      console.error('Error creating template:', error);
      alert('Fehler beim Erstellen der Vorlage: ' + error.message);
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
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              Vorlage erstellen aus: {scenario.title}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Name der Vorlage *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="z.B. Wohnung München Altbau"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Beschreibung
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="Beschreibe diese Vorlage..."
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Kategorie
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
              ))}
            </select>
          </div>

          {/* Visibility Settings */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Sichtbarkeit & Einstellungen
            </label>
            <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="rounded"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900 flex items-center gap-2">
                  {isPublic ? <Share2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  {isPublic ? 'Öffentlich' : 'Privat'}
                </div>
                <div className="text-xs text-gray-500">
                  {isPublic ? 'Für alle Teammitglieder sichtbar' : 'Nur für dich sichtbar'}
                </div>
              </div>
            </label>
            <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="rounded"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">Standard-Vorlage</div>
                <div className="text-xs text-gray-500">
                  Als Standard-Vorlage für neue Berechnungen verwenden
                </div>
              </div>
            </label>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map(tag => (
                <Badge key={tag} variant="outline" className="flex items-center gap-1">
                  {tag}
                  <button onClick={() => handleRemoveTag(tag)} className="hover:text-red-600">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="Neuer Tag..."
              />
              <Button onClick={handleAddTag} variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Checklist */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Standard-Checkliste
            </label>
            <div className="space-y-2 mb-2">
              {checklist.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                  <input type="checkbox" defaultChecked={item.completed} disabled className="rounded" />
                  <span className="flex-1 text-sm">{item.text}</span>
                  <button
                    onClick={() => handleRemoveChecklistItem(idx)}
                    className="text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newChecklistItem}
                onChange={(e) => setNewChecklistItem(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddChecklistItem())}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="Neuer Checklisten-Punkt..."
              />
              <Button onClick={handleAddChecklistItem} variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Preview of Data */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">📊 Vorlagen-Daten</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-blue-700">Kaufpreis:</span>
                <span className="ml-2 font-medium text-blue-900">
                  {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(scenario.inputs?.kaufpreis || 0)}
                </span>
              </div>
              <div>
                <span className="text-blue-700">Kaltmiete:</span>
                <span className="ml-2 font-medium text-blue-900">
                  {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(scenario.inputs?.kaltmiete || 0)}
                </span>
              </div>
            </div>
            <p className="text-xs text-blue-700 mt-2">
              Alle Eingabewerte aus diesem Szenario werden in der Vorlage gespeichert
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4">
          <div className="flex gap-3">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Abbrechen
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !name.trim()}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
            >
              {saving ? (
                'Wird gespeichert...'
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Vorlage erstellen
                </>
              )}
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}