import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AIExportButton({ startDate, endDate }) {
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const response = await base44.functions.invoke('exportAILogs', {
        startDate: startDate || null,
        endDate: endDate || null,
        format: 'csv'
      });

      if (response.data) {
        // Create download link
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-logs-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
        
        toast.success('Export erfolgreich');
      }
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Export fehlgeschlagen');
    } finally {
      setExporting(false);
    }
  }

  return (
    <Button onClick={handleExport} disabled={exporting} variant="outline" size="sm">
      {exporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
      CSV Export
    </Button>
  );
}