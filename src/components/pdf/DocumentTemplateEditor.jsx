import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Eye, Save, Copy } from 'lucide-react';
import { DOCUMENT_TEMPLATES, TEMPLATE_STYLES } from './TemplateLibrary';
import { toast } from 'sonner';

export default function DocumentTemplateEditor({ onSave }) {
  const [templates, setTemplates] = useState(DOCUMENT_TEMPLATES);
  const [selectedTemplate, setSelectedTemplate] = useState('nebenkostenabrechnung');
  const [editingSections, setEditingSections] = useState({});
  const [preview, setPreview] = useState(null);

  const currentTemplate = templates[selectedTemplate];

  const handleSectionEdit = (sectionName, content) => {
    setEditingSections(prev => ({
      ...prev,
      [sectionName]: content
    }));
  };

  const handleAddVariable = (sectionName, variableName) => {
    if (!variableName.trim()) return;
    
    setTemplates(prev => ({
      ...prev,
      [selectedTemplate]: {
        ...prev[selectedTemplate],
        variables: {
          ...prev[selectedTemplate].variables,
          [sectionName]: [...(prev[selectedTemplate].variables[sectionName] || []), variableName]
        }
      }
    }));
  };

  const handleRemoveVariable = (sectionName, variableName) => {
    setTemplates(prev => ({
      ...prev,
      [selectedTemplate]: {
        ...prev[selectedTemplate],
        variables: {
          ...prev[selectedTemplate].variables,
          [sectionName]: prev[selectedTemplate].variables[sectionName].filter(v => v !== variableName)
        }
      }
    }));
  };

  const handleSave = async () => {
    try {
      if (onSave) {
        await onSave({
          templateName: selectedTemplate,
          template: currentTemplate,
          sections: editingSections
        });
      }
      toast.success('Template gespeichert');
    } catch (error) {
      toast.error('Fehler beim Speichern');
    }
  };

  const handleDuplicate = (templateName) => {
    const newName = `${templateName}_copy_${Date.now()}`;
    setTemplates(prev => ({
      ...prev,
      [newName]: JSON.parse(JSON.stringify(prev[templateName]))
    }));
    toast.success('Template dupliziert');
  };

  return (
    <div className="space-y-6">
      {/* Template Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Document Templates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            {Object.entries(templates).map(([key, template]) => (
              <Button
                key={key}
                variant={selectedTemplate === key ? 'default' : 'outline'}
                onClick={() => {
                  setSelectedTemplate(key);
                  setEditingSections({});
                }}
                className="gap-2"
              >
                {template.name}
                <Badge variant="secondary">{template.sections.length} Sections</Badge>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Template Editor */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{currentTemplate.name}</CardTitle>
              <p className="text-sm text-gray-600">{currentTemplate.description}</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDuplicate(selectedTemplate)}
                className="gap-2"
              >
                <Copy className="w-4 h-4" />
                Duplizieren
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                className="gap-2"
              >
                <Save className="w-4 h-4" />
                Speichern
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs defaultValue={currentTemplate.sections[0]} className="w-full">
            <TabsList className="grid w-full gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(currentTemplate.sections.length, 4)}, 1fr)` }}>
              {currentTemplate.sections.map(section => (
                <TabsTrigger key={section} value={section}>
                  {section}
                </TabsTrigger>
              ))}
            </TabsList>

            {currentTemplate.sections.map(section => (
              <TabsContent key={section} value={section} className="space-y-4">
                {/* Variables for this section */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Verfügbare Variablen</label>
                  <div className="flex gap-2 flex-wrap">
                    {(currentTemplate.variables[section] || []).map(variable => (
                      <div key={variable} className="flex items-center gap-1 bg-purple-100 px-2 py-1 rounded">
                        <code className="text-sm">
                          {variable}
                        </code>
                        <button
                          onClick={() => handleRemoveVariable(section, variable)}
                          className="text-red-600 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Neue Variable hinzufügen (z.B. propertyName)"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddVariable(section, e.target.value);
                          e.target.value = '';
                        }
                      }}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        const input = e.target.closest('.flex').querySelector('input');
                        if (input.value) {
                          handleAddVariable(section, input.value);
                          input.value = '';
                        }
                      }}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Section Content */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Inhalt ({section})</label>
                  <Textarea
                    placeholder={`Geben Sie den Inhalt für ${section} ein. Verwenden Sie {{variableName}} für Variablen.`}
                    value={editingSections[section] || ''}
                    onChange={(e) => handleSectionEdit(section, e.target.value)}
                    className="min-h-32 font-mono text-sm"
                  />
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Preview */}
      {Object.keys(editingSections).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Vorschau
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(editingSections).map(([section, content]) => (
              <div key={section} className="p-4 border rounded" style={{ borderColor: TEMPLATE_STYLES.colors.border }}>
                <h4 className="font-semibold mb-2" style={{ color: TEMPLATE_STYLES.colors.primary }}>
                  {section}
                </h4>
                <p className="text-sm whitespace-pre-wrap">{content}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}