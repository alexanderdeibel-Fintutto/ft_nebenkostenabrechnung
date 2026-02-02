import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Download, Mail, Palette, Loader } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function PDFExportModal({
  inputs,
  results,
  marketData,
  onClose = () => {}
}) {
  const [step, setStep] = useState('options'); // options, design, exporting
  const [format, setFormat] = useState('download');
  const [designConfig, setDesignConfig] = useState({
    primaryColor: '#a855f7',
    accentColor: '#f97316',
    companyName: 'FinTuttO'
  });
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    setStep('exporting');

    try {
      const response = await base44.functions.invoke('generateEnhancedPDF', {
        inputs,
        results,
        marketData,
        designConfig,
        format
      });

      if (format === 'download' && response.data) {
        // Blob als Download
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Mietrendite_${new Date().toISOString().slice(0, 10)}.pdf`;
        document.body.appendChild(link);
        link.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(link);
        toast.success('✅ PDF wurde heruntergeladen');
      } else if (format === 'email') {
        toast.success('✅ PDF wurde per E-Mail versendet');
      }

      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('❌ Export fehlgeschlagen: ' + error.message);
      setStep('options');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
      >
        <AnimatePresence mode="wait">
          {/* Step 1: Export Options */}
          {step === 'options' && (
            <motion.div
              key="options"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <CardHeader className="bg-gradient-to-r from-purple-600 to-orange-500 text-white">
                <CardTitle className="text-xl">PDF exportieren</CardTitle>
                <CardDescription className="text-purple-100">
                  Wähle Format und Einstellungen
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6 space-y-4">
                {/* Export Format */}
                <div>
                  <label className="text-sm font-bold text-gray-900 mb-2 block">
                    Exportformat
                  </label>
                  <div className="space-y-2">
                    <button
                      onClick={() => setFormat('download')}
                      className={`w-full p-3 rounded-lg border-2 transition-all ${
                        format === 'download'
                          ? 'border-purple-600 bg-purple-50'
                          : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Download className="w-5 h-5 text-purple-600" />
                        <span className="font-medium">Herunterladen</span>
                      </div>
                      <p className="text-xs text-gray-600 text-left mt-1">
                        PDF wird lokal gespeichert
                      </p>
                    </button>

                    <button
                      onClick={() => setFormat('email')}
                      className={`w-full p-3 rounded-lg border-2 transition-all ${
                        format === 'email'
                          ? 'border-purple-600 bg-purple-50'
                          : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Mail className="w-5 h-5 text-orange-600" />
                        <span className="font-medium">Per E-Mail versenden</span>
                      </div>
                      <p className="text-xs text-gray-600 text-left mt-1">
                        PDF wird an deine E-Mail gesendet
                      </p>
                    </button>
                  </div>
                </div>

                {/* Design Preview */}
                <div>
                  <label className="text-sm font-bold text-gray-900 mb-2 block flex items-center gap-2">
                    <Palette className="w-4 h-4" />
                    Design-Vorschau
                  </label>
                  <div
                    className="h-20 rounded-lg border-2 border-gray-200 overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${designConfig.primaryColor} 0%, ${designConfig.accentColor} 100%)`
                    }}
                  >
                    <div className="h-full flex items-end justify-center pb-2">
                      <span className="text-white text-sm font-bold">
                        {designConfig.companyName}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={() => {
                      setStep('design');
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    <Palette className="w-4 h-4 mr-2" />
                    Anpassen
                  </Button>
                  <Button
                    onClick={handleExport}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-700 hover:to-orange-600"
                  >
                    Exportieren
                  </Button>
                </div>
              </CardContent>
            </motion.div>
          )}

          {/* Step 2: Design Customization */}
          {step === 'design' && (
            <motion.div
              key="design"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <CardHeader className="bg-gradient-to-r from-purple-600 to-orange-500 text-white">
                <CardTitle className="text-lg">Design anpassen</CardTitle>
              </CardHeader>

              <CardContent className="p-6 space-y-4">
                {/* Primary Color */}
                <div>
                  <label className="text-sm font-bold text-gray-900 block mb-2">
                    Primärfarbe
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={designConfig.primaryColor}
                      onChange={(e) =>
                        setDesignConfig({
                          ...designConfig,
                          primaryColor: e.target.value
                        })
                      }
                      className="w-12 h-10 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={designConfig.primaryColor}
                      onChange={(e) =>
                        setDesignConfig({
                          ...designConfig,
                          primaryColor: e.target.value
                        })
                      }
                      className="flex-1 px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>

                {/* Accent Color */}
                <div>
                  <label className="text-sm font-bold text-gray-900 block mb-2">
                    Akzentfarbe
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={designConfig.accentColor}
                      onChange={(e) =>
                        setDesignConfig({
                          ...designConfig,
                          accentColor: e.target.value
                        })
                      }
                      className="w-12 h-10 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={designConfig.accentColor}
                      onChange={(e) =>
                        setDesignConfig({
                          ...designConfig,
                          accentColor: e.target.value
                        })
                      }
                      className="flex-1 px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>

                {/* Company Name */}
                <div>
                  <label className="text-sm font-bold text-gray-900 block mb-2">
                    Firmennamen
                  </label>
                  <input
                    type="text"
                    value={designConfig.companyName}
                    onChange={(e) =>
                      setDesignConfig({
                        ...designConfig,
                        companyName: e.target.value
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={() => setStep('options')}
                    variant="outline"
                    className="flex-1"
                  >
                    Zurück
                  </Button>
                  <Button
                    onClick={handleExport}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-orange-500"
                  >
                    Exportieren
                  </Button>
                </div>
              </CardContent>
            </motion.div>
          )}

          {/* Step 3: Exporting */}
          {step === 'exporting' && (
            <motion.div
              key="exporting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-12 text-center"
            >
              <Loader className="w-12 h-12 animate-spin mx-auto mb-4 text-purple-600" />
              <p className="text-lg font-bold text-gray-900">PDF wird generiert...</p>
              <p className="text-sm text-gray-600 mt-2">Bitte warten Sie einen Moment</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}