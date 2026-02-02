import React, { useState } from 'react';
import SavedCalculations from '../components/documents/SavedCalculations';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calculator, FileText } from 'lucide-react';

export default function MyDocuments() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to={createPageUrl('Home')} className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Calculator className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-gray-900">FinTuttO</span>
            </Link>
          </div>
          <Link to={createPageUrl('Tool')}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Zurück zum Rechner
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <FileText className="w-8 h-8 text-indigo-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Meine Berechnungen</h1>
            <p className="text-gray-600">Alle gespeicherten Analysen und PDF-Exporte</p>
          </div>
        </div>

        <SavedCalculations />
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8 mt-12">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Calculator className="w-4 h-4 text-white" />
              </div>
              <span className="text-gray-600">Ein Tool von <span className="font-semibold text-gray-900">FinTuttO</span></span>
            </div>
            <div className="flex gap-6 text-sm text-gray-500">
              <a href="/impressum" className="hover:text-indigo-600 transition-colors">Impressum</a>
              <a href="/datenschutz" className="hover:text-indigo-600 transition-colors">Datenschutz</a>
              <a href="https://vermietify.de" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 transition-colors">Vermietify</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}