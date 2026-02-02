import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { base44 } from '@/api/base44Client';
import { Upload, FileImage, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function OCRUploader() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [documentType, setDocumentType] = useState('invoice');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);

  function handleFileSelect(e) {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith('image/')) {
      toast.error('Nur Bilddateien (JPG, PNG) erlaubt');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('Datei zu groß (max 10MB)');
      return;
    }

    setFile(selectedFile);
    setResult(null);

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(selectedFile);
  }

  async function handleProcess() {
    if (!file) return;

    setProcessing(true);
    try {
      // Upload file
      const uploadResponse = await base44.integrations.Core.UploadFile({ file });
      const imageUrl = uploadResponse.file_url;

      // Process with OCR
      const ocrResponse = await base44.functions.invoke('aiOCR', {
        imageUrl,
        documentType,
        extractionSchema: null // Auto-detect
      });

      if (ocrResponse.data?.success) {
        setResult(ocrResponse.data);
        toast.success('Dokument erfolgreich ausgelesen');
      } else {
        toast.error(ocrResponse.data?.error || 'OCR fehlgeschlagen');
      }
    } catch (error) {
      console.error('OCR error:', error);
      toast.error('Fehler beim Verarbeiten');
    } finally {
      setProcessing(false);
    }
  }

  function handleReset() {
    setFile(null);
    setPreview(null);
    setResult(null);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileImage className="w-5 h-5" />
          Beleg-Scanner (OCR)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!preview ? (
          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground mb-4">
              Laden Sie ein Bild einer Rechnung, eines Belegs oder Vertrags hoch
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload">
              <Button asChild>
                <span>Datei auswählen</span>
              </Button>
            </label>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Preview */}
            <div className="relative border rounded-lg overflow-hidden">
              <img src={preview} alt="Preview" className="w-full max-h-96 object-contain" />
            </div>

            {/* Document Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Dokumenttyp</label>
              <Select value={documentType} onValueChange={setDocumentType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="invoice">Rechnung</SelectItem>
                  <SelectItem value="receipt">Beleg/Kassenbon</SelectItem>
                  <SelectItem value="contract">Vertrag</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button onClick={handleProcess} disabled={processing} className="flex-1">
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verarbeite...
                  </>
                ) : (
                  'Jetzt auslesen'
                )}
              </Button>
              <Button onClick={handleReset} variant="outline">
                Zurücksetzen
              </Button>
            </div>

            {/* Result */}
            {result && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-900">Erfolgreich ausgelesen</span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="text-muted-foreground">Modell:</div>
                    <div>{result.model}</div>
                    
                    <div className="text-muted-foreground">Tokens:</div>
                    <div>
                      {result.usage?.input_tokens || 0} → {result.usage?.output_tokens || 0}
                    </div>
                    
                    <div className="text-muted-foreground">Kosten:</div>
                    <div>€{result.usage?.cost_eur?.toFixed(4) || 0}</div>
                  </div>

                  <div className="mt-3 p-3 bg-white rounded border">
                    <div className="text-xs font-medium mb-2">Extrahierte Daten:</div>
                    <pre className="text-xs overflow-auto max-h-48">
                      {JSON.stringify(result.data, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}