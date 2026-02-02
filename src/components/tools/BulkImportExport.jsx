import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, Download, FileUp } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function BulkImportExport({ calculations = [] }) {
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setImporting(true);

      // Upload file
      const uploadResponse = await base44.integrations.Core.UploadFile({
        file: file
      });

      // Import scenarios
      const importResponse = await base44.functions.invoke('importScenarios', {
        fileUrl: uploadResponse.file_url,
        format: file.name.endsWith('.csv') ? 'csv' : 'json'
      });

      if (importResponse.data.success) {
        toast.success(`✅ ${importResponse.data.imported} Szenarien importiert`);
      }
    } catch (err) {
      console.error('Import error:', err);
      toast.error('Fehler beim Importieren');
    } finally {
      setImporting(false);
    }
  };

  const exportCalculations = (format) => {
    try {
      setExporting(true);

      let data, filename, type;

      if (format === 'json') {
        data = JSON.stringify(calculations, null, 2);
        filename = 'calculations.json';
        type = 'application/json';
      } else {
        // Create CSV
        const headers = ['Titel', 'Kaufpreis', 'Miete', 'Rendite', 'Cashflow'];
        const rows = calculations.map(c => [
          c.title,
          c.inputs?.kaufpreis || '',
          c.inputs?.monatsmiete || '',
          c.results?.bruttoRendite?.toFixed(2) || '',
          c.results?.cashflowMonatlich?.toFixed(2) || ''
        ]);

        const csv = [headers, ...rows]
          .map(row => row.map(cell => `"${cell}"`).join(','))
          .join('\n');

        data = csv;
        filename = 'calculations.csv';
        type = 'text/csv';
      }

      const blob = new Blob([data], { type });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      toast.success(`✅ ${calculations.length} als ${format.toUpperCase()} exportiert`);
    } catch (err) {
      toast.error('Fehler beim Exportieren');
    } finally {
      setExporting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Import */}
        <Card className="glass">
          <CardContent className="p-6 space-y-4 flex flex-col h-full">
            <div>
              <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-2">
                <Upload className="w-5 h-5 text-green-600" />
                Importieren
              </h3>
              <p className="text-sm text-gray-600">
                JSON oder CSV Dateien hochladen
              </p>
            </div>

            <label className="flex-1 flex items-center justify-center p-8 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer transition-all">
              <div className="text-center">
                <FileUp className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-900">Datei auswählen</p>
                <p className="text-xs text-gray-600 mt-1">CSV oder JSON</p>
              </div>
              <input
                type="file"
                accept=".json,.csv"
                onChange={handleFileUpload}
                disabled={importing}
                className="hidden"
              />
            </label>

            {importing && <p className="text-center text-sm text-gray-600">⏳ Importiert...</p>}
          </CardContent>
        </Card>

        {/* Export */}
        <Card className="glass">
          <CardContent className="p-6 space-y-4 flex flex-col h-full">
            <div>
              <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-2">
                <Download className="w-5 h-5 text-blue-600" />
                Exportieren
              </h3>
              <p className="text-sm text-gray-600">
                {calculations.length} Berechnungen exportieren
              </p>
            </div>

            <div className="flex-1 flex flex-col gap-3 justify-center">
              <Button
                onClick={() => exportCalculations('json')}
                disabled={calculations.length === 0 || exporting}
                className="bg-blue-600 hover:bg-blue-700 w-full"
              >
                📄 JSON
              </Button>
              <Button
                onClick={() => exportCalculations('csv')}
                disabled={calculations.length === 0 || exporting}
                className="bg-green-600 hover:bg-green-700 w-full"
              >
                📊 CSV
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}