import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Zap, Plus, Edit, Trash2, Copy } from 'lucide-react';
import { toast } from 'sonner';

const FEATURES = [
  { value: 'chat', label: 'Chat' },
  { value: 'ocr', label: 'OCR/Dokumentenerkennung' },
  { value: 'analysis', label: 'Analyse' },
  { value: 'categorization', label: 'Kategorisierung' },
  { value: 'meter_management', label: 'Zählerverwaltung' }
];

export default function AISystemPromptManager() {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState('chat');
  const [formData, setFormData] = useState({ name: '', description: '', system_prompt: '' });

  useEffect(() => {
    loadPrompts();
  }, []);

  async function loadPrompts() {
    try {
      const data = await base44.entities.AISystemPrompt.list();
      setPrompts(data || []);
    } catch (error) {
      toast.error('Fehler beim Laden der Prompts');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!formData.name?.trim() || !formData.system_prompt?.trim()) {
      toast.error('Bitte füllen Sie alle Felder aus');
      return;
    }

    try {
      if (editingId) {
        await base44.entities.AISystemPrompt.update(editingId, {
          ...formData,
          feature_key: selectedFeature,
          updated_by: (await base44.auth.me())?.email,
          version: (prompts.find(p => p.id === editingId)?.version || 0) + 1
        });
        toast.success('Prompt aktualisiert');
      } else {
        await base44.entities.AISystemPrompt.create({
          ...formData,
          feature_key: selectedFeature,
          created_by: (await base44.auth.me())?.email,
          version: 1
        });
        toast.success('Prompt erstellt');
      }
      loadPrompts();
      setOpen(false);
      setFormData({ name: '', description: '', system_prompt: '' });
      setEditingId(null);
    } catch (error) {
      toast.error('Fehler beim Speichern');
      console.error(error);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Diesen Prompt wirklich löschen?')) return;
    try {
      await base44.entities.AISystemPrompt.delete(id);
      toast.success('Prompt gelöscht');
      loadPrompts();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  }

  function handleEdit(prompt) {
    setEditingId(prompt.id);
    setSelectedFeature(prompt.feature_key);
    setFormData({
      name: prompt.name,
      description: prompt.description,
      system_prompt: prompt.system_prompt
    });
    setOpen(true);
  }

  function handleDuplicate(prompt) {
    setEditingId(null);
    setSelectedFeature(prompt.feature_key);
    setFormData({
      name: prompt.name + ' (Kopie)',
      description: prompt.description,
      system_prompt: prompt.system_prompt
    });
    setOpen(true);
  }

  if (loading) return <Card><CardContent className="p-6">Lädt...</CardContent></Card>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Zap className="w-5 h-5" />
          System-Prompts verwalten
        </h2>
        <Button onClick={() => { setOpen(true); setEditingId(null); setFormData({ name: '', description: '', system_prompt: '' }); }}>
          <Plus className="w-4 h-4 mr-2" /> Neuer Prompt
        </Button>
      </div>

      {/* Prompts Grid */}
      <div className="grid gap-4">
        {FEATURES.map(feature => {
          const featurePrompts = prompts.filter(p => p.feature_key === feature.value);
          return (
            <Card key={feature.value}>
              <CardHeader>
                <CardTitle className="text-lg">{feature.label}</CardTitle>
              </CardHeader>
              <CardContent>
                {featurePrompts.length === 0 ? (
                  <p className="text-gray-500">Keine Prompts vorhanden</p>
                ) : (
                  <div className="space-y-3">
                    {featurePrompts.map(prompt => (
                      <div key={prompt.id} className="p-3 bg-gray-50 rounded-lg border">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold">{prompt.name}</h4>
                            <p className="text-sm text-gray-600">{prompt.description}</p>
                            <div className="flex gap-2 mt-2">
                              <Badge variant="outline">v{prompt.version}</Badge>
                              {prompt.is_active && <Badge className="bg-green-600">Aktiv</Badge>}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost" onClick={() => handleEdit(prompt)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => handleDuplicate(prompt)}>
                              <Copy className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => handleDelete(prompt.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500">{prompt.system_prompt?.substring(0, 100)}...</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Prompt bearbeiten' : 'Neuer Prompt'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Feature</label>
              <Select value={selectedFeature} onValueChange={setSelectedFeature}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FEATURES.map(f => (
                    <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Beschreibung</label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium">System-Prompt</label>
              <Textarea
                value={formData.system_prompt}
                onChange={(e) => setFormData({...formData, system_prompt: e.target.value})}
                className="h-32"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Abbrechen</Button>
              <Button onClick={handleSave}>Speichern</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}