import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Copy, Trash2 } from 'lucide-react';

export default function PermissionTemplateManager({ templates = [], onCreateTemplate, onApplyTemplate, onDeleteTemplate }) {
  const [open, setOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    permissions: { can_view: true, can_download: false, can_edit: false, can_share: false }
  });

  const defaultTemplates = [
    {
      id: 'internal-read-only',
      name: '📄 Nur Lesen (Intern)',
      description: 'Nur ansehen, keine Downloads',
      permissions: { can_view: true, can_download: false, can_edit: false, can_share: false }
    },
    {
      id: 'partner-read-download',
      name: '🤝 Partner (Lesen + Download)',
      description: 'Ansehen und herunterladen',
      permissions: { can_view: true, can_download: true, can_edit: false, can_share: false }
    },
    {
      id: 'collaborator-edit',
      name: '✏️ Mitarbeiter (Bearbeitung)',
      description: 'Vollständiger Zugriff außer Teilen',
      permissions: { can_view: true, can_download: true, can_edit: true, can_share: false }
    },
    {
      id: 'owner-admin',
      name: '🔑 Besitzer (Admin)',
      description: 'Vollständiger Zugriff',
      permissions: { can_view: true, can_download: true, can_edit: true, can_share: true }
    }
  ];

  const allTemplates = [...defaultTemplates, ...templates];

  const handleCreateTemplate = () => {
    if (newTemplate.name) {
      onCreateTemplate(newTemplate);
      setNewTemplate({ name: '', description: '', permissions: {} });
      setOpen(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium">Berechtigungsvorlagen</p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="h-6 text-xs">
              <Plus className="h-3 w-3 mr-1" />
              Neue
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-sm">Neue Vorlage erstellen</DialogTitle>
            </DialogHeader>
            <div className="space-y-2">
              <input
                type="text"
                value={newTemplate.name}
                onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Name (z.B. Mieter Nur-Lesen)"
                className="w-full px-2 py-1 border rounded text-xs"
              />
              <textarea
                value={newTemplate.description}
                onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Beschreibung"
                className="w-full px-2 py-1 border rounded text-xs h-12 resize-none"
              />
              <Button onClick={handleCreateTemplate} className="w-full text-xs h-7">
                Erstellen
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {allTemplates.map(template => (
          <Card
            key={template.id}
            className="cursor-pointer hover:border-purple-400 transition"
          >
            <CardContent className="p-2">
              <div className="flex items-start justify-between gap-1">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium">{template.name}</p>
                  <p className="text-xs text-gray-600 line-clamp-1">
                    {template.description}
                  </p>
                  <div className="flex gap-0.5 mt-1 flex-wrap">
                    {template.permissions.can_view && (
                      <Badge variant="outline" className="text-xs">👁️</Badge>
                    )}
                    {template.permissions.can_download && (
                      <Badge variant="outline" className="text-xs">📥</Badge>
                    )}
                    {template.permissions.can_edit && (
                      <Badge variant="outline" className="text-xs">✏️</Badge>
                    )}
                    {template.permissions.can_share && (
                      <Badge variant="outline" className="text-xs">🔗</Badge>
                    )}
                  </div>
                </div>

                <div className="flex gap-1 flex-shrink-0">
                  <button
                    onClick={() => onApplyTemplate(template)}
                    className="p-1 hover:bg-gray-100 rounded transition"
                  >
                    <Copy className="h-3 w-3 text-gray-600" />
                  </button>
                  {!template.id.startsWith('internal-') && (
                    <button
                      onClick={() => onDeleteTemplate(template.id)}
                      className="p-1 hover:bg-gray-100 rounded transition"
                    >
                      <Trash2 className="h-3 w-3 text-gray-400" />
                    </button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}