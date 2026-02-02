import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X, Download, Loader2 } from 'lucide-react';

export default function PdfPreviewModal({ pdfBlob, onClose, onDownload, loading }) {
  const iframeRef = useRef(null);

  useEffect(() => {
    if (pdfBlob && iframeRef.current) {
      const url = URL.createObjectURL(pdfBlob);
      iframeRef.current.src = url;

      return () => URL.revokeObjectURL(url);
    }
  }, [pdfBlob]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">PDF-Vorschau</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PDF Viewer */}
        <div className="flex-1 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
            </div>
          ) : pdfBlob ? (
            <iframe
              ref={iframeRef}
              className="w-full h-full"
              title="PDF Preview"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              Keine Vorschau verfügbar
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-4 border-t border-gray-200">
          <Button onClick={onClose} variant="outline" className="flex-1">
            Schließen
          </Button>
          <Button 
            onClick={onDownload}
            disabled={!pdfBlob}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Herunterladen
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}