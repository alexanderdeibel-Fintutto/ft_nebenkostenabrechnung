import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function NKDataImporter({ onDataImported }) {
  const [loading, setLoading] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const text = await file.text();
      const lines = text.split('\n').filter(l => l.trim());
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      
      const data = {
        contracts: [],
        costs: [],
        heating_readings: []
      };

      // Erkenne Datentyp basierend auf Headers
      if (headers.includes('mieter') || headers.includes('tenant_id')) {
        // Mietverträge
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim());
          const row = {};
          headers.forEach((h, idx) => row[h] = values[idx]);
          data.contracts.push(row);
        }
      } else if (headers.includes('kostenart') || headers.includes('cost_type')) {
        // Kosten
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim());
          const row = {};
          headers.forEach((h, idx) => row[h] = values[idx]);
          data.costs.push(row);
        }
      } else if (headers.includes('heizstand') || headers.includes('meter_reading')) {
        // Heizstände
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim());
          const row = {};
          headers.forEach((h, idx) => row[h] = values[idx]);
          data.heating_readings.push(row);
        }
      }

      const result = await base44.functions.invoke('processNKDataImport', { data, fileName: file.name });
      
      setImportResult(result.data);
      onDataImported(result.data);
      toast.success(`${file.name} erfolgreich importiert`);
    } catch (err) {
      toast.error('Import fehlgeschlagen: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daten importieren (CSV)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="border-2 border-dashed rounded-lg p-6 text-center">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            disabled={loading}
            className="hidden"
            id="csv-upload"
          />
          <label htmlFor="csv-upload" className="cursor-pointer">
            <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm font-medium">CSV-Datei hochladen</p>
            <p className="text-xs text-gray-500">Mietverträge, Kosten oder Heizstände</p>
          </label>
        </div>

        {importResult && (
          <div className="space-y-2 bg-blue-50 p-4 rounded-lg">
            {importResult.contracts_imported > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-600" />
                {importResult.contracts_imported} Mietverträge
              </div>
            )}
            {importResult.costs_imported > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-600" />
                {importResult.costs_imported} Kosten
              </div>
            )}
            {importResult.readings_imported > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-600" />
                {importResult.readings_imported} Heizstände
              </div>
            )}
            {importResult.warnings?.length > 0 && (
              <div className="mt-2 space-y-1">
                {importResult.warnings.map((w, idx) => (
                  <div key={idx} className="flex gap-2 text-xs text-orange-700">
                    <AlertCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}