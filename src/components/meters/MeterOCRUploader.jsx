import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function MeterOCRUploader({ propertyId, unitId, onMetersAdded }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('Datei zu groß (max. 10 MB)');
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Bitte eine Datei auswählen');
      return;
    }

    setLoading(true);
    try {
      // Lade Datei hoch
      const uploadRes = await base44.integrations.Core.UploadFile({ file });

      // Extrahiere Zählerdaten
      const { data: result } = await base44.functions.invoke('meterOCRExtraction', {
        file_url: uploadRes.file_url,
        property_id: propertyId,
        unit_id: unitId || undefined
      });

      setResults(result);
      toast.success(`${result.meters_created} Zähler hinzugefügt`);
      
      if (onMetersAdded) {
        onMetersAdded(result.readings);
      }

      // Reset
      setFile(null);
      setPreview(null);
    } catch (err) {
      console.error(err);
      toast.error('OCR-Verarbeitung fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  if (results) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>✅ Zähler hinzugefügt</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {results.readings.map((meter, idx) => (
              <div key={idx} className="p-3 bg-slate-50 rounded border">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium">{meter.meter_type}</div>
                    <div className="text-sm text-gray-600">Nr. {meter.meter_number}</div>
                  </div>
                  {meter.needs_replacement ? (
                    <Badge className="bg-red-600">Austausch nötig</Badge>
                  ) : (
                    <Badge className="bg-green-600">OK</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
          <Button 
            onClick={() => setResults(null)}
            className="w-full mt-4"
            variant="outline"
          >
            Weiteres Dokument hinzufügen
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Zähler automatisch erkennen
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {preview ? (
            <div className="w-full bg-gray-100 rounded p-2">
              <img src={preview} alt="Preview" className="max-h-48 mx-auto" />
            </div>
          ) : (
            <label className="border-2 border-dashed rounded p-8 text-center cursor-pointer hover:bg-slate-50">
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="text-gray-600">
                <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="font-medium">Energierechnung hochladen</p>
                <p className="text-sm text-gray-500">PNG, JPG oder PDF (max. 10 MB)</p>
              </div>
            </label>
          )}

          {file && (
            <div className="p-3 bg-blue-50 rounded border border-blue-200 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-blue-700">{file.name}</span>
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={!file || loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Analysiere...
              </>
            ) : (
              'Zähler extrahieren'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}