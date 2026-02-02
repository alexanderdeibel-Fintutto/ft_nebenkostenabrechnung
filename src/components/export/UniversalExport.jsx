import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, FileJson, FileText, Table } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

export default function UniversalExport({ data, filename = 'export' }) {
  const [exporting, setExporting] = useState(false);

  const exportAsJSON = () => {
    setExporting(true);
    try {
      const dataStr = JSON.stringify(data, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      downloadFile(blob, `${filename}.json`);
      toast.success('JSON exportiert');
    } catch (err) {
      toast.error('Fehler beim Export');
    } finally {
      setExporting(false);
    }
  };

  const exportAsCSV = () => {
    setExporting(true);
    try {
      const array = Array.isArray(data) ? data : [data];
      const headers = Object.keys(array[0] || {});
      const csv = [
        headers.join(','),
        ...array.map(row => headers.map(h => JSON.stringify(row[h])).join(','))
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      downloadFile(blob, `${filename}.csv`);
      toast.success('CSV exportiert');
    } catch (err) {
      toast.error('Fehler beim Export');
    } finally {
      setExporting(false);
    }
  };

  const downloadFile = (blob, name) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={exporting}>
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={exportAsJSON}>
          <FileJson className="w-4 h-4 mr-2" />
          JSON
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportAsCSV}>
          <Table className="w-4 h-4 mr-2" />
          CSV
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}