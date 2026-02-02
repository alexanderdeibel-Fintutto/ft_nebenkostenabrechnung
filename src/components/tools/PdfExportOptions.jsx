import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Lock, Eye, Download, Loader2 } from 'lucide-react';

export default function PdfExportOptions({ onExport, onPreview, loading }) {
  const [notes, setNotes] = useState('');
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleExport = () => {
    onExport({
      notes: notes.trim(),
      password: usePassword ? password : null
    });
  };

  const handlePreview = () => {
    onPreview({
      notes: notes.trim(),
      password: null // Preview ohne Passwort
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl border border-gray-200 p-6 space-y-4"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-indigo-100 rounded-lg">
          <FileText className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Bank-PDF Export</h3>
          <p className="text-sm text-gray-500">Professionelles PDF für Bankgespräche</p>
        </div>
      </div>

      {/* Notizen */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Eigene Notizen (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="z.B. 'Für Finanzierungsgespräch bei der Sparkasse' oder 'Investitionsentscheidung Q1 2026'"
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
          rows={3}
          maxLength={500}
        />
        <p className="text-xs text-gray-500 mt-1">{notes.length}/500 Zeichen</p>
      </div>

      {/* Erweiterte Optionen */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
      >
        {showAdvanced ? '▼' : '▶'} Erweiterte Optionen
      </button>

      {showAdvanced && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="space-y-4 pt-2"
        >
          {/* Passwortschutz */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="usePassword"
                checked={usePassword}
                onChange={(e) => setUsePassword(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
              />
              <label htmlFor="usePassword" className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                <Lock className="w-4 h-4" />
                PDF mit Passwort schützen
              </label>
            </div>

            {usePassword && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Passwort eingeben..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  minLength={4}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Mind. 4 Zeichen. Wird benötigt, um das PDF zu öffnen.
                </p>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <Button
          onClick={handlePreview}
          disabled={loading}
          variant="outline"
          className="flex-1"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Eye className="w-4 h-4 mr-2" />
          )}
          Vorschau
        </Button>
        <Button
          onClick={handleExport}
          disabled={loading || (usePassword && password.length < 4)}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Download className="w-4 h-4 mr-2" />
          )}
          Herunterladen
        </Button>
      </div>

      <p className="text-xs text-gray-500 text-center">
        Das PDF enthält alle Kennzahlen in banküblichem Format
      </p>
    </motion.div>
  );
}