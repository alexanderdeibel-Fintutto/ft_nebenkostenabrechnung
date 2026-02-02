import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { FileText, Download, Calendar, Loader, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

export default function ReportLibrary() {
  const [templates, setTemplates] = useState([]);
  const [generatedReports, setGeneratedReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [templatesData, reportsData] = await Promise.all([
        base44.entities.ReportTemplate.list('-created_date', 20),
        base44.entities.GeneratedReport.list('-created_date', 20)
      ]);
      setTemplates(templatesData || []);
      setGeneratedReports(reportsData || []);
    } catch (error) {
      console.error('Failed to load reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (templateId) => {
    try {
      setGenerating(templateId);
      const response = await base44.functions.invoke('generateReport', {
        template_id: templateId,
        formats: ['csv', 'json']
      });
      await loadData();
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setGenerating(null);
    }
  };

  const handleDelete = async (reportId) => {
    if (!confirm('Report löschen?')) return;
    try {
      await base44.entities.GeneratedReport.delete(reportId);
      await loadData();
    } catch (error) {
      console.error('Failed to delete report:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader className="h-6 w-6 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Templates */}
      <div>
        <h3 className="text-sm font-semibold mb-3">Report Templates</h3>
        <div className="space-y-2">
          {templates.map((template) => (
            <Card key={template.id}>
              <CardContent className="p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">{template.name}</p>
                    <div className="flex gap-1 mt-1">
                      <Badge className="text-xs bg-purple-100 text-purple-800">
                        {template.report_type}
                      </Badge>
                      <Badge className="text-xs bg-gray-100 text-gray-800">
                        {template.usage_count || 0}x verwendet
                      </Badge>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleGenerate(template.id)}
                    disabled={generating === template.id}
                    size="sm"
                    className="gap-2"
                  >
                    {generating === template.id ? (
                      <Loader className="h-3 w-3 animate-spin" />
                    ) : (
                      <FileText className="h-3 w-3" />
                    )}
                    Generieren
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Generated Reports */}
      <div>
        <h3 className="text-sm font-semibold mb-3">Generierte Reports</h3>
        <div className="space-y-2">
          {generatedReports.map((report) => (
            <Card key={report.id}>
              <CardContent className="p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">{report.report_name}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(report.generated_at), 'dd.MM.yyyy HH:mm')}
                    </div>
                    <div className="flex gap-1 mt-2">
                      {report.file_formats?.map((file, i) => (
                        <a
                          key={i}
                          href={file.file_url}
                          download
                          className="text-xs text-purple-600 hover:underline"
                        >
                          {file.format.toUpperCase()}
                        </a>
                      ))}
                    </div>
                  </div>
                  <Button
                    onClick={() => handleDelete(report.id)}
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}