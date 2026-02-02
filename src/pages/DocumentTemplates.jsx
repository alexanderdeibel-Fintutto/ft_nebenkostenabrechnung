import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { FileText, Plus, Edit2, Trash2, Eye } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import DocumentTemplateEditor from '@/components/pdf/DocumentTemplateEditor';
import { toast } from 'sonner';

export default function DocumentTemplates() {
  const [user, setUser] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      loadTemplates();
    };
    loadUser();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      // TODO: Fetch templates from database
      setTemplates([]);
    } catch (error) {
      console.error('Error loading templates:', error);
      toast.error('Fehler beim Laden der Templates');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTemplate = async (templateData) => {
    try {
      setLoading(true);
      
      if (editingTemplate) {
        // Update existing template
        await base44.entities.TemplateVersion.update(editingTemplate.id, {
          template_content: JSON.stringify(templateData.template),
          sections: JSON.stringify(templateData.sections)
        });
        toast.success('Template aktualisiert');
      } else {
        // Create new template
        await base44.entities.TemplateVersion.create({
          template_type: templateData.templateName,
          template_content: JSON.stringify(templateData.template),
          sections: JSON.stringify(templateData.sections),
          is_active: true
        });
        toast.success('Template erstellt');
      }

      setShowEditor(false);
      setEditingTemplate(null);
      loadTemplates();
    } catch (error) {
      console.error('Error saving template:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTemplate = async (templateId) => {
    if (!window.confirm('Template wirklich löschen?')) return;

    try {
      await base44.entities.TemplateVersion.delete(templateId);
      toast.success('Template gelöscht');
      loadTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Fehler beim Löschen');
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <FileText className="w-8 h-8 text-purple-600" />
              Document Templates
            </h1>
            <p className="text-gray-600 mt-1">Verwalten Sie Ihre Document-Templates</p>
          </div>
          <Button
            onClick={() => {
              setEditingTemplate(null);
              setShowEditor(!showEditor);
            }}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Neues Template
          </Button>
        </div>

        {/* Editor */}
        {showEditor && (
          <Card>
            <CardContent className="p-6">
              <DocumentTemplateEditor onSave={handleSaveTemplate} />
            </CardContent>
          </Card>
        )}

        {/* Templates List */}
        {!showEditor && (
          <div className="space-y-4">
            {templates.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-600">Keine Templates vorhanden</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Erstellen Sie Ihr erstes Template, um zu beginnen
                  </p>
                </CardContent>
              </Card>
            ) : (
              templates.map(template => (
                <Card key={template.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{template.name}</h3>
                        <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="outline">{template.type}</Badge>
                          <Badge variant={template.is_active ? 'default' : 'secondary'}>
                            {template.is_active ? 'Aktiv' : 'Inaktiv'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingTemplate(template);
                            setShowEditor(true);
                          }}
                          className="gap-2"
                        >
                          <Edit2 className="w-4 h-4" />
                          Bearbeiten
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          Vorschau
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteTemplate(template.id)}
                          className="gap-2 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                          Löschen
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}