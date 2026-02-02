import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { X, Plus } from 'lucide-react';
import useAuth from '../useAuth';

const CATEGORIES = [
  { value: 'wohnung', label: '🏢 Wohnung' },
  { value: 'haus', label: '🏠 Haus' },
  { value: 'gewerbe', label: '🏪 Gewerbe' },
  { value: 'neubau', label: '🏗️ Neubau' },
  { value: 'bestand', label: '📦 Bestand' },
  { value: 'sanierung', label: '🔧 Sanierung' },
  { value: 'custom', label: '⭐ Eigene' }
];

export default function CreateTemplateModal({ template, onClose, onSave }) {
  const { user } = useAuth();
  const [name, setName] = useState(template?.name || '');
  const [description, setDescription] = useState(template?.description || '');
  const [category, setCategory] = useState(template?.category || 'custom');
  const [templateData, setTemplateData] = useState(template?.template_data || {});
  const [isPublic, setIsPublic] = useState(template?.is_public || false);
  const [tags, setTags] = useState(template?.tags || []);
  const [newTag, setNewTag] = useState('');
  const [checklist, setChecklist] = useState(template?.checklist || []);
  const [newCheckItem, setNewCheckItem] = useState('');
  const [comments, setComments] = useState(template?.comments || []);
  const [newComment, setNewComment] = useState('');
  const [changeNotes, setChangeNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Load from current scenario if available
  useEffect(() => {
    if (!template) {
      const urlParams = new URLSearchParams(window.location.search);
      const dataParam = urlParams.get('data');
      if (dataParam) {
        try {
          const data = JSON.parse(decodeURIComponent(dataParam));
          if (data.formInputs) {
            setTemplateData(data.formInputs);
          }
        } catch (e) {
          console.error('Error parsing URL data:', e);
        }
      }
    }
  }, [template]);

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Bitte gib einen Namen ein');
      return;
    }

    setSaving(true);
    try {
      const data = {
        name: name.trim(),
        description: description.trim(),
        category,
        template_data: templateData,
        is_public: isPublic,
        tags,
        checklist,
        comments
      };

      if (template) {
        // Create new version
        const currentVersion = template.version || 1;
        const newVersion = currentVersion + 1;

        await base44.entities.TemplateVersion.create({
          template_id: template.id,
          version_number: currentVersion,
          name: template.name,
          description: template.description,
          template_data: template.template_data,
          category: template.category,
          checklist: template.checklist,
          comments: template.comments,
          tags: template.tags,
          is_active: false,
          change_notes: changeNotes
        });

        await base44.entities.ScenarioTemplate.update(template.id, {
          ...data,
          version: newVersion
        });
      } else {
        await base44.entities.ScenarioTemplate.create({
          ...data,
          version: 1
        });
      }

      onSave();
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Fehler beim Speichern');
    } finally {
      setSaving(false);
    }
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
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
        className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">
            {template ? 'Vorlage bearbeiten' : 'Neue Vorlage erstellen'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z.B. Standard Wohnungs-Kalkulation"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Beschreibung
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Beschreibe, wofür diese Vorlage verwendet wird..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kategorie
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              {CATEGORIES.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map(tag => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm flex items-center gap-1"
                >
                  {tag}
                  <button
                    onClick={() => setTags(tags.filter(t => t !== tag))}
                    className="hover:text-indigo-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTag()}
                placeholder="Neuer Tag..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
              <Button onClick={addTag} variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="public"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="public" className="text-sm text-gray-700">
              Für alle Teammitglieder sichtbar machen
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Standard-Checkliste
            </label>
            <div className="space-y-2 mb-2">
              {checklist.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={(e) => {
                      const updated = [...checklist];
                      updated[idx].completed = e.target.checked;
                      setChecklist(updated);
                    }}
                    className="rounded"
                  />
                  <span className="flex-1 text-sm">{item.text}</span>
                  <button
                    onClick={() => setChecklist(checklist.filter((_, i) => i !== idx))}
                    className="text-red-600 hover:text-red-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCheckItem}
                onChange={(e) => setNewCheckItem(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && newCheckItem.trim()) {
                    setChecklist([...checklist, { text: newCheckItem.trim(), completed: false }]);
                    setNewCheckItem('');
                  }
                }}
                placeholder="Neuer Checklisten-Punkt..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
              <Button
                onClick={() => {
                  if (newCheckItem.trim()) {
                    setChecklist([...checklist, { text: newCheckItem.trim(), completed: false }]);
                    setNewCheckItem('');
                  }
                }}
                variant="outline"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kommentare / Hinweise
            </label>
            <div className="space-y-2 mb-2 max-h-32 overflow-y-auto">
              {comments.map((comment, idx) => (
                <div key={idx} className="p-2 bg-blue-50 border border-blue-200 rounded text-sm">
                  <div className="flex items-start justify-between">
                    <p className="flex-1">{comment.text}</p>
                    <button
                      onClick={() => setComments(comments.filter((_, i) => i !== idx))}
                      className="text-red-600 hover:text-red-800 ml-2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {comment.author} • {new Date(comment.timestamp).toLocaleDateString('de-DE')}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && newComment.trim()) {
                    setComments([...comments, {
                      text: newComment.trim(),
                      author: user.email,
                      timestamp: new Date().toISOString()
                    }]);
                    setNewComment('');
                  }
                }}
                placeholder="Kommentar hinzufügen..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
              <Button
                onClick={() => {
                  if (newComment.trim()) {
                    setComments([...comments, {
                      text: newComment.trim(),
                      author: user.email,
                      timestamp: new Date().toISOString()
                    }]);
                    setNewComment('');
                  }
                }}
                variant="outline"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {template && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Änderungsnotizen (optional)
              </label>
              <textarea
                value={changeNotes}
                onChange={(e) => setChangeNotes(e.target.value)}
                placeholder="Was wurde in dieser Version geändert?"
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
            <p className="text-sm text-gray-600">
              📋 Template-Daten: {Object.keys(templateData).length} Felder gespeichert
            </p>
          </div>
        </div>

        <div className="flex gap-2 mt-6 pt-6 border-t">
          <Button onClick={onClose} variant="outline" className="flex-1">
            Abbrechen
          </Button>
          <Button
            onClick={handleSave}
            disabled={!name.trim() || saving}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
          >
            {saving ? 'Speichere...' : template ? 'Aktualisieren' : 'Erstellen'}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}