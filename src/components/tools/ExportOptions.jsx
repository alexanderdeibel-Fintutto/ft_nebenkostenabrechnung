import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, File, Table2, Loader2, FileText, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { usePremiumAccess } from './usePremiumAccess';
import PdfExportOptions from './PdfExportOptions';
import PdfPreviewModal from './PdfPreviewModal';

export default function ExportOptions({ results, formInputs, calculationId }) {
  const [exporting, setExporting] = useState(null);
  const [showPdfOptions, setShowPdfOptions] = useState(false);
  const [pdfPreview, setPdfPreview] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  
  const { hasAccess: hasPdfAccess, loading: pdfLoading } = usePremiumAccess('pdf', calculationId);

  const handleExportCSV = async () => {
    setExporting('csv');
    try {
      // CSV Header
      const headers = [
        'Kennzahl',
        'Wert',
        'Einheit'
      ];

      const rows = [
        ['INVESTITION', '', ''],
        ['Kaufpreis', results.kaufpreis, '€'],
        ['Kaufnebenkosten', results.kaufnebenkosten, '€'],
        ['Gesamtinvestition', results.gesamtinvestition, '€'],
        ['', '', ''],
        ['MIETEINNAHMEN', '', ''],
        ['Monatliche Miete', results.kaltmiete_monat, '€'],
        ['Jahresmiete (brutto)', results.jahresmiete_brutto, '€'],
        ['Mietausfall', results.mietausfall, '€'],
        ['Effektive Jahresmiete', results.jahresmiete_netto, '€'],
        ['', '', ''],
        ['KOSTEN', '', ''],
        ['Laufende Kosten / Jahr', results.laufende_kosten, '€'],
        ['Reinertrag / Jahr', results.reinertrag, '€'],
        ['Reinertrag / Monat', results.cashflow_monat, '€'],
        ['', '', ''],
        ['RENDITEN', '', ''],
        ['Brutto-Rendite', results.bruttoRendite_gesamt, '%'],
        ['Netto-Rendite', results.nettoRendite, '%'],
        ['Kaufpreisfaktor', results.kaufpreisfaktor, 'x'],
        ['', '', ''],
        ...(results.finanzierung_aktiv ? [
          ['FINANZIERUNG', '', ''],
          ['Eigenkapital', results.eigenkapital, '€'],
          ['Darlehen', results.darlehen, '€'],
          ['Zinssatz', results.zinssatz, '%'],
          ['Tilgung', results.tilgung, '%'],
          ['Monatliche Rate', results.monatlicheRate, '€'],
          ['Eigenkapitalrendite', results.eigenkapitalRendite, '%'],
          ['', '', '']
        ] : [])
      ];

      const csv = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `mietrendite-analyse-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('CSV export error:', error);
      alert('Fehler beim CSV-Export');
    } finally {
      setExporting(null);
    }
  };

  const handleExportExcel = async () => {
    setExporting('excel');
    try {
      const { write } = await import('xlsx');
      const XLSX = await import('xlsx');

      // Prepare data
      const data = [
        ['MIETRENDITE-ANALYSE', '', new Date().toLocaleDateString('de-DE')],
        ['', '', ''],
        ['INVESTITION', '', ''],
        ['Kaufpreis', results.kaufpreis, '€'],
        ['Grunderwerbsteuer', results.grunderwerbsteuer, '€'],
        ['Maklerkosten', results.makler, '€'],
        ['Notarkosten', results.notar, '€'],
        ['Gesamtinvestition', results.gesamtinvestition, '€'],
        ['', '', ''],
        ['OBJEKTDATEN', '', ''],
        ['Wohnfläche', results.wohnflaeche, 'm²'],
        ['Baujahr', results.baujahr, ''],
        ['', '', ''],
        ['MIETEINNAHMEN', '', ''],
        ['Monatliche Miete', results.kaltmiete_monat, '€'],
        ['Jahresmiete (brutto)', results.jahresmiete_brutto, '€'],
        ['Mietausfallrisiko', results.mietausfallrisiko, '%'],
        ['Mietausfall', results.mietausfall, '€'],
        ['Effektive Jahresmiete', results.jahresmiete_netto, '€'],
        ['', '', ''],
        ['LAUFENDE KOSTEN', '', ''],
        ['Hausgeld (nicht umlegbar)', results.hausgeld_nicht_umlegbar, '€'],
        ['Instandhaltungsrücklage', results.instandhaltung_jahr, '€'],
        ['Sonstige Kosten', results.nicht_umlagefaehige_kosten, '€'],
        ['Gesamtkosten / Jahr', results.laufende_kosten, '€'],
        ['Reinertrag / Jahr', results.reinertrag, '€'],
        ['', '', ''],
        ['RENDITEN', '', ''],
        ['Brutto-Rendite (Kaufpreis)', results.bruttoRendite_kaufpreis, '%'],
        ['Brutto-Rendite (Gesamtinv.)', results.bruttoRendite_gesamt, '%'],
        ['Netto-Rendite', results.nettoRendite, '%'],
        ['', '', ''],
        ['KENNZAHLEN', '', ''],
        ['Kaufpreisfaktor', results.kaufpreisfaktor, 'x'],
        ['Mietmultiplikator', results.mietmultiplikator, 'Jahre'],
        ['Miete pro m²', results.miete_pro_qm, '€'],
        ['Cashflow / Monat', results.cashflow_monat, '€'],
        ['Bewertung', results.bewertung, ''],
        ['Bewertung (Punkte)', results.bewertung_punkte, 'Punkte'],
        ...(results.finanzierung_aktiv ? [
          ['', '', ''],
          ['FINANZIERUNG', '', ''],
          ['Eigenkapital', results.eigenkapital, '€'],
          ['Darlehen', results.darlehen, '€'],
          ['Eigenkapitalquote', (results.eigenkapital / results.gesamtinvestition) * 100, '%'],
          ['Beleihung', (results.darlehen / results.kaufpreis) * 100, '%'],
          ['Zinssatz', results.zinssatz, '%'],
          ['Tilgung', results.tilgung, '%'],
          ['Jährliche Zinsen', results.jaehrlicheZinsen, '€'],
          ['Jährliche Tilgung', results.jaehrlicheTilgung, '€'],
          ['Monatliche Rate', results.monatlicheRate, '€'],
          ['Eigenkapitalrendite', results.eigenkapitalRendite, '%']
        ] : [])
      ];

      const ws = XLSX.utils.aoa_to_sheet(data);
      ws['!cols'] = [{ wch: 30 }, { wch: 15 }, { wch: 10 }];
      
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Analyse');
      
      XLSX.writeFile(wb, `mietrendite-analyse-${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error('Excel export error:', error);
      alert('Fehler beim Excel-Export');
    } finally {
      setExporting(null);
    }
  };

  const handleGeneratePDF = async (options) => {
    setExporting('pdf');
    try {
      const response = await base44.functions.invoke('generateBankPDF', {
        results,
        formInputs,
        notes: options.notes,
        password: options.password
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      return blob;
    } catch (error) {
      console.error('PDF generation error:', error);
      alert('Fehler beim Erstellen des PDFs');
      return null;
    } finally {
      setExporting(null);
    }
  };

  const handleExportPDF = async (options) => {
    const blob = await handleGeneratePDF(options);
    if (blob) {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `investitionsanalyse-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      setShowPdfOptions(false);
    }
  };

  const handlePreviewPDF = async (options) => {
    const blob = await handleGeneratePDF(options);
    if (blob) {
      setPdfPreview(blob);
      setShowPreview(true);
    }
  };

  const handleDownloadFromPreview = () => {
    if (pdfPreview) {
      const url = window.URL.createObjectURL(pdfPreview);
      const a = document.createElement('a');
      a.href = url;
      a.download = `investitionsanalyse-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      setShowPreview(false);
      setShowPdfOptions(false);
    }
  };

  const handleExportJSON = () => {
    setExporting('json');
    try {
      const exportData = {
        timestamp: new Date().toISOString(),
        results,
        inputs: formInputs
      };

      const json = JSON.stringify(exportData, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `mietrendite-daten-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('JSON export error:', error);
      alert('Fehler beim JSON-Export');
    } finally {
      setExporting(null);
    }
  };

  const handlePdfClick = () => {
    if (hasPdfAccess) {
      setShowPdfOptions(true);
    } else {
      alert('Premium-Feature: Bank-PDF Export ist nur mit Premium verfügbar.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-500 to-blue-500 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <Download className="w-5 h-5" />
            <div>
              <h3 className="font-semibold">Daten exportieren</h3>
              <p className="text-sm text-indigo-100">Speichere deine Analyse in verschiedenen Formaten</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid md:grid-cols-3 gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={handleExportCSV}
              disabled={exporting !== null}
              className="flex flex-col items-center gap-3 p-4 border border-gray-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition-all disabled:opacity-50"
            >
              {exporting === 'csv' ? (
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
              ) : (
                <Table2 className="w-8 h-8 text-indigo-600" />
              )}
              <div className="text-center">
                <p className="font-semibold text-gray-900">CSV Export</p>
                <p className="text-xs text-gray-500">Für Excel / Google Sheets</p>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={handleExportExcel}
              disabled={exporting !== null}
              className="flex flex-col items-center gap-3 p-4 border border-gray-200 rounded-xl hover:border-green-300 hover:bg-green-50 transition-all disabled:opacity-50"
            >
              {exporting === 'excel' ? (
                <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
              ) : (
                <Table2 className="w-8 h-8 text-green-600" />
              )}
              <div className="text-center">
                <p className="font-semibold text-gray-900">Excel Export</p>
                <p className="text-xs text-gray-500">.xlsx Datei</p>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={handleExportJSON}
              disabled={exporting !== null}
              className="flex flex-col items-center gap-3 p-4 border border-gray-200 rounded-xl hover:border-purple-300 hover:bg-purple-50 transition-all disabled:opacity-50"
            >
              {exporting === 'json' ? (
                <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
              ) : (
                <File className="w-8 h-8 text-purple-600" />
              )}
              <div className="text-center">
                <p className="font-semibold text-gray-900">JSON Export</p>
                <p className="text-xs text-gray-500">Rohdaten speichern</p>
              </div>
            </motion.button>
          </div>

          <div className="mt-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={handlePdfClick}
              disabled={exporting !== null || pdfLoading}
              className={`w-full flex flex-col items-center gap-3 p-4 border-2 rounded-xl transition-all disabled:opacity-50 ${
                hasPdfAccess 
                  ? 'border-indigo-300 bg-indigo-50 hover:border-indigo-400 hover:bg-indigo-100'
                  : 'border-gray-300 bg-gray-50 hover:border-gray-400'
              }`}
            >
              <div className="flex items-center gap-2">
                {hasPdfAccess ? (
                  <FileText className="w-8 h-8 text-indigo-600" />
                ) : (
                  <>
                    <FileText className="w-8 h-8 text-gray-400" />
                    <Lock className="w-5 h-5 text-gray-400" />
                  </>
                )}
              </div>
              <div className="text-center">
                <p className={`font-semibold ${hasPdfAccess ? 'text-indigo-900' : 'text-gray-700'}`}>
                  Bank-PDF Export {hasPdfAccess && '✓'}
                </p>
                <p className="text-xs text-gray-600">
                  {hasPdfAccess 
                    ? 'Professionelles PDF mit Notizen & Passwortschutz'
                    : 'Premium-Feature für Bank-Gespräche'}
                </p>
              </div>
            </motion.button>
          </div>

          <div className="bg-blue-50 rounded-xl p-4 mt-4 border border-blue-200">
            <p className="text-sm text-blue-900">
              💡 <strong>Tipp:</strong> Exportiere deine Daten regelmäßig, um mehrere Szenarien zu vergleichen und zu archivieren.
            </p>
          </div>
        </div>
      </div>

      {/* PDF Export Options Modal */}
      <AnimatePresence>
        {showPdfOptions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowPdfOptions(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <PdfExportOptions
                onExport={handleExportPDF}
                onPreview={handlePreviewPDF}
                loading={exporting === 'pdf'}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PDF Preview Modal */}
      <AnimatePresence>
        {showPreview && (
          <PdfPreviewModal
            pdfBlob={pdfPreview}
            onClose={() => {
              setShowPreview(false);
              setPdfPreview(null);
            }}
            onDownload={handleDownloadFromPreview}
            loading={exporting === 'pdf'}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}