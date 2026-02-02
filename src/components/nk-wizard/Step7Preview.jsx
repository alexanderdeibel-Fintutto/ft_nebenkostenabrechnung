import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, Download, FileArchive, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/components/services/supabaseClient';
import { base44 } from '@/api/base44Client';
import PricingCheckout from './PricingCheckout';

export default function Step7Preview({ data, onNext, onBack, onSaveDraft, isSaving }) {
  const [selectedResultId, setSelectedResultId] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const { data: tenantResults = [], isLoading } = useQuery({
    queryKey: ['tenant-results', data.statement_id],
    queryFn: async () => {
      const { data: results, error } = await supabase
        .from('operating_cost_tenant_results')
        .select('*')
        .eq('statement_id', data.statement_id);
      if (error) {
        console.error('Error loading tenant results:', error);
        return [];
      }
      return results || [];
    }
  });

  // Select first result by default
  useEffect(() => {
    if (tenantResults.length > 0 && !selectedResultId) {
      setSelectedResultId(tenantResults[0].id);
    }
  }, [tenantResults]);

  // Generate PDF when result changes
  useEffect(() => {
    if (selectedResultId) {
      generatePreview();
    }
  }, [selectedResultId]);

  const generatePreview = async () => {
    try {
      setDownloadingPdf(true);
      const response = await base44.functions.invoke('generateOperatingCostPDF', {
        statement_id: data.statement_id,
        tenant_result_id: selectedResultId
      });
      setPdfUrl(response.data.pdf_url);
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('PDF konnte nicht generiert werden');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const downloadSinglePdf = async () => {
    if (!pdfUrl) return;
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = `NK_Abrechnung_${selectedResultId}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAllPdfs = async () => {
    try {
      toast.loading('Generiere PDFs...');
      const pdfs = [];

      for (const result of tenantResults) {
        const response = await base44.functions.invoke('generateOperatingCostPDF', {
          statement_id: data.statement_id,
          tenant_result_id: result.id
        });
        pdfs.push(response.data.pdf_url);
      }

      // For now, open each PDF in a new tab
      // In production, you'd use a library like jszip to create a ZIP file
      pdfs.forEach((url, idx) => {
        setTimeout(() => window.open(url, '_blank'), idx * 500);
      });

      toast.success(`${pdfs.length} PDFs öffnen sich...`);
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Fehler beim Download');
    }
  };

  const getResultTitle = (result) => {
    if (result.is_vacancy) {
      return '🏢 LEERSTAND';
    }
    return `👤 ${result.tenant?.first_name || ''} ${result.tenant?.last_name || ''}`;
  };

  const selectedResult = tenantResults.find(r => r.id === selectedResultId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-purple-600" />
          Schritt 7: Vorschau & Download
        </h2>
        <p className="text-gray-600 mt-1">
          Überprüfe die generierten PDFs vor dem Versand
        </p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
            <p className="text-gray-600">Lade Ergebnisse...</p>
          </CardContent>
        </Card>
      ) : tenantResults.length === 0 ? (
        <Card className="border-red-300 bg-red-50">
          <CardContent className="p-6 text-center">
            <p className="text-red-800">Keine Ergebnisse gefunden. Bitte führe Step 6 aus.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Result Selection */}
          <Card>
            <CardContent className="p-6">
              <label className="text-sm font-semibold">Abrechnung auswählen:</label>
              <Select value={selectedResultId} onValueChange={setSelectedResultId}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tenantResults.map(result => (
                    <SelectItem key={result.id} value={result.id}>
                      {result.is_vacancy ? '🏢 LEERSTAND' : `${result.tenant?.first_name} ${result.tenant?.last_name}`} 
                      {' '} - {result.result > 0 ? '+' : ''}{result.result.toFixed(2)} €
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* PDF Preview */}
          {downloadingPdf ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                <p className="text-gray-600">PDF wird generiert...</p>
              </CardContent>
            </Card>
          ) : pdfUrl ? (
            <Card>
              <CardContent className="p-6">
                <div className="bg-gray-100 rounded-lg overflow-hidden" style={{ height: '600px' }}>
                  <iframe
                    src={`${pdfUrl}#toolbar=0`}
                    width="100%"
                    height="100%"
                    frameBorder="0"
                  />
                </div>
              </CardContent>
            </Card>
          ) : null}

          {/* Summary */}
          {selectedResult && !selectedResult.is_vacancy && (
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Zusammenfassung</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-gray-600">Gesamtkosten</div>
                    <div className="text-2xl font-bold text-purple-600">
                      {selectedResult.total_costs.toFixed(2)} €
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Vorauszahlungen</div>
                    <div className="text-2xl font-bold text-gray-600">
                      -{selectedResult.total_prepayments.toFixed(2)} €
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Ergebnis</div>
                    <div className={`text-2xl font-bold ${selectedResult.result > 0 ? 'text-orange-600' : selectedResult.result < 0 ? 'text-green-600' : 'text-gray-600'}`}>
                      {selectedResult.result > 0 ? '+' : ''}{selectedResult.result.toFixed(2)} €
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Download Options */}
          <PricingCheckout feature="pdf_export">
            <Card>
              <CardContent className="p-6 space-y-3">
                <Button 
                  onClick={downloadSinglePdf}
                  className="w-full"
                  variant="outline"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Diese Abrechnung downloaden
                </Button>
                <Button 
                  onClick={downloadAllPdfs}
                  className="w-full"
                >
                  <FileArchive className="w-4 h-4 mr-2" />
                  Alle {tenantResults.length} Abrechnungen downloaden
                </Button>
              </CardContent>
            </Card>
          </PricingCheckout>

          <Alert>
            <AlertDescription>
              <strong>Hinweis:</strong> Die PDFs werden in hoher Qualität generiert und sind bereit zum Versand. 
              Überprüfe alle Abrechnungen vor dem Versand gründlich.
            </AlertDescription>
          </Alert>
        </>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack}>← Zurück</Button>
          <Button variant="outline" onClick={onSaveDraft} disabled={isSaving}>
            {isSaving ? 'Speichert...' : 'Speichern'}
          </Button>
        </div>
        <Button onClick={onNext}>Weiter →</Button>
      </div>
    </div>
  );
}