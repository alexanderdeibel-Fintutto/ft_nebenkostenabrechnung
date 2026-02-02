import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Mail, FileText, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function ShareReportExporter({ shares = [], logs = [] }) {
  const [exporting, setExporting] = useState(false);
  const [schedule, setSchedule] = useState('manual');

  const handleExport = async (format) => {
    setExporting(true);
    try {
      const { data } = await base44.functions.invoke('generateShareReport', {
        format,
        shares,
        logs,
        includeAnalytics: true,
        includeSummary: true
      });

      // Download file
      const link = document.createElement('a');
      link.href = data.downloadUrl;
      link.download = `Share-Report-${Date.now()}.${format}`;
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setExporting(false);
    }
  };

  const handleScheduleReport = async () => {
    try {
      await base44.functions.invoke('scheduleShareReport', {
        frequency: schedule,
        format: 'pdf',
        includeAnalytics: true
      });
      alert('Report eingeplant');
    } catch (error) {
      console.error('Scheduling failed:', error);
    }
  };

  return (
    <div className="space-y-3">
      {/* Export Options */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-1">
            <Download className="h-3 w-3" />
            Bericht exportieren
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex gap-1 flex-wrap">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleExport('pdf')}
              disabled={exporting}
              className="text-xs h-7"
            >
              {exporting && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
              📄 PDF
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleExport('xlsx')}
              disabled={exporting}
              className="text-xs h-7"
            >
              {exporting && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
              📊 Excel
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleExport('csv')}
              disabled={exporting}
              className="text-xs h-7"
            >
              {exporting && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
              📋 CSV
            </Button>
          </div>

          <div className="text-xs text-gray-600 p-2 bg-gray-50 rounded">
            Exportiert: {shares.length} Freigaben, {logs.length} Zugriffe
          </div>
        </CardContent>
      </Card>

      {/* Schedule Reports */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-1">
            <Mail className="h-3 w-3" />
            Automatische Berichte
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <select
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
            className="w-full px-2 py-1 border rounded text-xs"
          >
            <option value="manual">Manuell</option>
            <option value="daily">Täglich</option>
            <option value="weekly">Wöchentlich</option>
            <option value="monthly">Monatlich</option>
          </select>

          {schedule !== 'manual' && (
            <Button
              onClick={handleScheduleReport}
              className="w-full text-xs h-7"
            >
              Einplanen
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Report Preview */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Report Vorschau</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-600">Zeitraum:</span>
            <span>Letzte 30 Tage</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Freigaben:</span>
            <Badge variant="outline" className="text-xs">{shares.length}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Zugriffe:</span>
            <Badge variant="outline" className="text-xs">{logs.length}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Nutzer:</span>
            <Badge variant="outline" className="text-xs">
              {new Set(logs.map(l => l.user_email)).size}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}