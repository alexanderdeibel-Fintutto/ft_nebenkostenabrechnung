import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Plus, Trash2, Save, Play } from 'lucide-react';

export default function ReportBuilder({ onSave, onGenerate }) {
  const [template, setTemplate] = useState({
    name: '',
    report_type: 'document_analytics',
    data_sources: ['Document'],
    columns: [],
    filters: {}
  });

  const [newColumn, setNewColumn] = useState({ field: '', label: '' });

  const reportTypes = [
    { value: 'document_analytics', label: 'Document Analytics' },
    { value: 'user_activity', label: 'User Activity' },
    { value: 'compliance', label: 'Compliance' },
    { value: 'audit_trail', label: 'Audit Trail' }
  ];

  const handleAddColumn = () => {
    if (newColumn.field && newColumn.label) {
      setTemplate({
        ...template,
        columns: [...template.columns, newColumn]
      });
      setNewColumn({ field: '', label: '' });
    }
  };

  const handleRemoveColumn = (index) => {
    setTemplate({
      ...template,
      columns: template.columns.filter((_, i) => i !== index)
    });
  };

  const handleSave = async () => {
    try {
      const created = await base44.entities.ReportTemplate.create(template);
      onSave?.(created);
    } catch (error) {
      console.error('Failed to save template:', error);
    }
  };

  const handleGenerate = async () => {
    try {
      const response = await base44.functions.invoke('generateReport', {
        template_id: template.id,
        formats: ['csv', 'json']
      });
      onGenerate?.(response.data);
    } catch (error) {
      console.error('Failed to generate report:', error);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Report Builder</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Basic Info */}
          <div className="space-y-2">
            <label className="text-xs font-semibold">Report Name</label>
            <Input
              placeholder="Mein Report"
              value={template.name}
              onChange={(e) => setTemplate({ ...template, name: e.target.value })}
              className="text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold">Report Type</label>
            <select
              value={template.report_type}
              onChange={(e) => setTemplate({ ...template, report_type: e.target.value })}
              className="w-full h-9 px-3 text-sm border rounded-md"
            >
              {reportTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Columns */}
          <div className="space-y-2">
            <label className="text-xs font-semibold">Columns</label>
            <div className="flex gap-2">
              <Input
                placeholder="Field (z.B. name)"
                value={newColumn.field}
                onChange={(e) => setNewColumn({ ...newColumn, field: e.target.value })}
                className="text-sm flex-1"
              />
              <Input
                placeholder="Label (z.B. Dokumentname)"
                value={newColumn.label}
                onChange={(e) => setNewColumn({ ...newColumn, label: e.target.value })}
                className="text-sm flex-1"
              />
              <Button onClick={handleAddColumn} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-1 mt-2">
              {template.columns.map((col, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                  <Badge className="text-xs">{col.field}</Badge>
                  <span className="text-xs text-gray-600 flex-1">{col.label}</span>
                  <Button
                    onClick={() => handleRemoveColumn(index)}
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                  >
                    <Trash2 className="h-3 w-3 text-red-600" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t">
            <Button onClick={handleSave} className="flex-1 gap-2">
              <Save className="h-4 w-4" />
              Template speichern
            </Button>
            <Button onClick={handleGenerate} variant="outline" className="flex-1 gap-2">
              <Play className="h-4 w-4" />
              Report generieren
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}