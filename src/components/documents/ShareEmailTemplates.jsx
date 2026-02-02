import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Mail, Copy, Edit2, Save, X } from 'lucide-react';

const DEFAULT_TEMPLATES = {
  share: {
    name: 'Standard Freigabe',
    subject: 'Neues Dokument geteilt: {{documentName}}',
    body: `Hallo {{recipientName}},

{{senderName}} hat das Dokument "{{documentName}}" mit dir geteilt.

**Berechtigungen:** {{accessLevel}}
**Gültig bis:** {{expiresAt}}

{{customMessage}}

[Dokument öffnen]({{shareLink}})

---
Deine Dokumente verwalten: {{dashboardLink}}`
  },
  reminder: {
    name: 'Ablauf Erinnerung',
    subject: 'Erinnerung: Dokumentzugriff läuft ab',
    body: `Hallo {{recipientName}},

dein Zugriff auf "{{documentName}}" läuft in {{daysLeft}} Tagen ab.

**Ablaufdatum:** {{expiresAt}}

[Weiterhin zugreifen]({{shareLink}})`
  },
  revoke: {
    name: 'Widerruf Mitteilung',
    subject: 'Dokumentfreigabe widerrufen',
    body: `Hallo {{recipientName}},

die Freigabe für "{{documentName}}" wurde widerrufen.

Dein Zugriff ist nicht mehr aktiv.

Bei Fragen kontaktiere {{senderName}}.`
  }
};

export default function ShareEmailTemplates() {
  const [templates, setTemplates] = useState(DEFAULT_TEMPLATES);
  const [selectedTemplate, setSelectedTemplate] = useState('share');
  const [editing, setEditing] = useState(false);
  const [editedTemplate, setEditedTemplate] = useState(null);

  const handleEdit = (key) => {
    setEditedTemplate({ key, ...templates[key] });
    setEditing(true);
  };

  const handleSave = () => {
    if (editedTemplate) {
      setTemplates({
        ...templates,
        [editedTemplate.key]: {
          name: editedTemplate.name,
          subject: editedTemplate.subject,
          body: editedTemplate.body
        }
      });
      setEditing(false);
      setEditedTemplate(null);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setEditedTemplate(null);
  };

  const template = templates[selectedTemplate];

  return (
    <div className="space-y-4">
      {/* Template Selection */}
      <div className="flex gap-2 flex-wrap">
        {Object.entries(templates).map(([key, tmpl]) => (
          <button
            key={key}
            onClick={() => setSelectedTemplate(key)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition ${
              selectedTemplate === key
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {tmpl.name}
          </button>
        ))}
      </div>

      {/* Template Editor */}
      {editing && editedTemplate ? (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Template bearbeiten</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-xs font-medium block mb-1">Betreff</label>
              <input
                value={editedTemplate.subject}
                onChange={(e) =>
                  setEditedTemplate({ ...editedTemplate, subject: e.target.value })
                }
                className="w-full px-2 py-1 border rounded text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-medium block mb-1">Nachricht</label>
              <textarea
                value={editedTemplate.body}
                onChange={(e) =>
                  setEditedTemplate({ ...editedTemplate, body: e.target.value })
                }
                className="w-full px-2 py-1 border rounded text-xs h-32 font-mono"
              />
            </div>

            <div className="bg-yellow-50 border border-yellow-200 p-2 rounded text-xs">
              <p className="font-medium mb-1">Verfügbare Variablen:</p>
              <div className="grid grid-cols-2 gap-1">
                <code className="bg-white px-1 py-0.5 rounded">{'{{recipientName}}'}</code>
                <code className="bg-white px-1 py-0.5 rounded">{'{{documentName}}'}</code>
                <code className="bg-white px-1 py-0.5 rounded">{'{{senderName}}'}</code>
                <code className="bg-white px-1 py-0.5 rounded">{'{{accessLevel}}'}</code>
                <code className="bg-white px-1 py-0.5 rounded">{'{{expiresAt}}'}</code>
                <code className="bg-white px-1 py-0.5 rounded">{'{{shareLink}}'}</code>
              </div>
            </div>

            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave} className="flex-1">
                <Save className="h-3 w-3 mr-1" />
                Speichern
              </Button>
              <Button size="sm" variant="outline" onClick={handleCancel}>
                <X className="h-3 w-3 mr-1" />
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">{template.name}</CardTitle>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleEdit(selectedTemplate)}
              >
                <Edit2 className="h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs font-medium text-gray-600 mb-1">Betreff:</p>
              <p className="text-xs p-2 bg-gray-50 rounded font-mono border">
                {template.subject}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-600 mb-1">Nachricht:</p>
              <div className="text-xs p-2 bg-gray-50 rounded whitespace-pre-wrap font-mono border max-h-40 overflow-y-auto">
                {template.body}
              </div>
            </div>

            <Button variant="outline" size="sm" className="w-full text-xs">
              <Mail className="h-3 w-3 mr-1" />
              Vorschau
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}