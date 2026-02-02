import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Edit2, Trash2, Copy, Star } from 'lucide-react';

export default function ShareTemplateManager({ templates = [], onApply, onDelete, onSave }) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    access_level: 'view',
    permissions: {
      can_view: true,
      can_download: true,
      can_edit: false,
      can_share: false,
      can_delete: false
    },
    expiration_setting: 'never',
    send_notification: true
  });

  const handleEdit = (template) => {
    setEditingId(template.id);
    setFormData(template);
  };

  const handleSave = () => {
    onSave(formData);
    setFormData({
      name: '',
      access_level: 'view',
      permissions: {
        can_view: true,
        can_download: true,
        can_edit: false,
        can_share: false,
        can_delete: false
      },
      expiration_setting: 'never',
      send_notification: true
    });
    setEditingId(null);
  };

  const permissionLabels = {
    can_view: 'Ansehen',
    can_download: 'Herunterladen',
    can_edit: 'Bearbeiten',
    can_share: 'Teilen',
    can_delete: 'Löschen'
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Copy className="h-4 w-4 mr-2" />
          Templates ({templates.length})
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Share-Templates verwalten</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Templates List */}
          <div className="space-y-2">
            {templates.map(template => (
              <Card key={template.id}>
                <CardContent className="p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{template.name}</p>
                        {template.is_public && (
                          <Badge variant="secondary" className="text-xs">Public</Badge>
                        )}
                      </div>
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {Object.entries(template.permissions)
                          .filter(([_, v]) => v)
                          .map(([key, _]) => (
                            <Badge key={key} variant="outline" className="text-xs">
                              {permissionLabels[key]}
                            </Badge>
                          ))}
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        Verwendet: {template.usage_count}x
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          onApply(template);
                          setOpen(false);
                        }}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(template)}
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDelete(template.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Form */}
          {editingId || open ? (
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">
                  {editingId ? 'Template bearbeiten' : 'Neues Template'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <label className="text-xs font-medium">Name</label>
                  <input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="z.B. 'Nur Lesen (7 Tage)'"
                    className="w-full px-2 py-1 border rounded text-sm mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium block mb-2">Berechtigungen</label>
                  <div className="space-y-1">
                    {Object.entries(permissionLabels).map(([key, label]) => (
                      <label key={key} className="flex items-center gap-2 cursor-pointer text-xs">
                        <Checkbox
                          checked={formData.permissions[key]}
                          onCheckedChange={(checked) =>
                            setFormData({
                              ...formData,
                              permissions: { ...formData.permissions, [key]: checked }
                            })
                          }
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium">Ablauf</label>
                  <select
                    value={formData.expiration_setting}
                    onChange={(e) => setFormData({ ...formData, expiration_setting: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm mt-1"
                  >
                    <option value="never">Nie</option>
                    <option value="7days">7 Tage</option>
                    <option value="30days">30 Tage</option>
                    <option value="90days">90 Tage</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSave} className="flex-1">
                    Speichern
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingId(null);
                      setFormData({
                        name: '',
                        access_level: 'view',
                        permissions: {
                          can_view: true,
                          can_download: true,
                          can_edit: false,
                          can_share: false,
                          can_delete: false
                        },
                        expiration_setting: 'never',
                        send_notification: true
                      });
                    }}
                  >
                    Abbrechen
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}