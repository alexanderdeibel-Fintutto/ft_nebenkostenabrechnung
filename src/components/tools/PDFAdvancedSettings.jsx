import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Settings, FileText } from 'lucide-react';

const FONTS = ['Arial', 'Times New Roman', 'Helvetica', 'Georgia', 'Courier New'];
const LANGUAGES = [
  { code: 'de', name: '🇩🇪 Deutsch' },
  { code: 'en', name: '🇬🇧 English' },
  { code: 'fr', name: '🇫🇷 Français' },
  { code: 'es', name: '🇪🇸 Español' }
];

export default function PDFAdvancedSettings({ settings, onSettingsChange }) {
  const [expandedSection, setExpandedSection] = useState(null);

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleChange = (key, value) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Erweiterte Einstellungen
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Schrift */}
          <div className="border-b pb-4">
            <button
              onClick={() => toggleSection('font')}
              className="w-full flex justify-between items-center py-2 hover:bg-gray-50 px-2 rounded"
            >
              <h4 className="font-semibold text-gray-900">Schrifteinstellungen</h4>
              <span className={`transform transition ${expandedSection === 'font' ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {expandedSection === 'font' && (
              <div className="mt-4 space-y-4 ml-2">
                <div>
                  <label className="text-sm font-medium text-gray-700">Schriftart</label>
                  <select
                    value={settings.font || 'Arial'}
                    onChange={e => handleChange('font', e.target.value)}
                    className="w-full mt-2 px-3 py-2 border border-gray-300 rounded"
                  >
                    {FONTS.map(font => (
                      <option key={font} value={font}>
                        {font}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Basis-Schriftgröße: {settings.baseFontSize || 11}pt
                  </label>
                  <input
                    type="range"
                    min="8"
                    max="16"
                    step="0.5"
                    value={settings.baseFontSize || 11}
                    onChange={e => handleChange('baseFontSize', parseFloat(e.target.value))}
                    className="w-full mt-2"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settings.useLineSpacing || false}
                    onChange={e => handleChange('useLineSpacing', e.target.checked)}
                    id="line-spacing"
                  />
                  <label htmlFor="line-spacing" className="text-sm text-gray-700">
                    Erhöhter Zeilenabstand (für bessere Lesbarkeit)
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Kopf- & Fußzeile */}
          <div className="border-b pb-4">
            <button
              onClick={() => toggleSection('header')}
              className="w-full flex justify-between items-center py-2 hover:bg-gray-50 px-2 rounded"
            >
              <h4 className="font-semibold text-gray-900">Kopf- & Fußzeile</h4>
              <span className={`transform transition ${expandedSection === 'header' ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {expandedSection === 'header' && (
              <div className="mt-4 space-y-3 ml-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settings.showHeader || false}
                    onChange={e => handleChange('showHeader', e.target.checked)}
                    id="show-header"
                  />
                  <label htmlFor="show-header" className="text-sm font-medium">Kopfzeile anzeigen</label>
                </div>

                {settings.showHeader && (
                  <input
                    type="text"
                    value={settings.headerText || ''}
                    onChange={e => handleChange('headerText', e.target.value)}
                    placeholder="Kopfzeilentext"
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                )}

                <div className="flex items-center gap-2 mt-3">
                  <input
                    type="checkbox"
                    checked={settings.showFooter || false}
                    onChange={e => handleChange('showFooter', e.target.checked)}
                    id="show-footer"
                  />
                  <label htmlFor="show-footer" className="text-sm font-medium">Fußzeile anzeigen</label>
                </div>

                {settings.showFooter && (
                  <input
                    type="text"
                    value={settings.footerText || ''}
                    onChange={e => handleChange('footerText', e.target.value)}
                    placeholder="z.B. © 2026 Meine Firma"
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                )}

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settings.showPageNumbers || false}
                    onChange={e => handleChange('showPageNumbers', e.target.checked)}
                    id="page-numbers"
                  />
                  <label htmlFor="page-numbers" className="text-sm font-medium">Seitennummern</label>
                </div>
              </div>
            )}
          </div>

          {/* Sprache & Formate */}
          <div className="border-b pb-4">
            <button
              onClick={() => toggleSection('locale')}
              className="w-full flex justify-between items-center py-2 hover:bg-gray-50 px-2 rounded"
            >
              <h4 className="font-semibold text-gray-900">Sprache & Formate</h4>
              <span className={`transform transition ${expandedSection === 'locale' ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {expandedSection === 'locale' && (
              <div className="mt-4 space-y-4 ml-2">
                <div>
                  <label className="text-sm font-medium text-gray-700">Sprache</label>
                  <select
                    value={settings.language || 'de'}
                    onChange={e => handleChange('language', e.target.value)}
                    className="w-full mt-2 px-3 py-2 border border-gray-300 rounded"
                  >
                    {LANGUAGES.map(lang => (
                      <option key={lang.code} value={lang.code}>
                        {lang.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Datumsformat</label>
                  <select
                    value={settings.dateFormat || 'de-DE'}
                    onChange={e => handleChange('dateFormat', e.target.value)}
                    className="w-full mt-2 px-3 py-2 border border-gray-300 rounded"
                  >
                    <option value="de-DE">24.01.2026 (Deutsch)</option>
                    <option value="en-US">01/24/2026 (US)</option>
                    <option value="en-GB">24/01/2026 (UK)</option>
                    <option value="ISO">2026-01-24 (ISO)</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Währungsformat</label>
                  <select
                    value={settings.currency || 'EUR'}
                    onChange={e => handleChange('currency', e.target.value)}
                    className="w-full mt-2 px-3 py-2 border border-gray-300 rounded"
                  >
                    <option value="EUR">€ Euro</option>
                    <option value="USD">$ US Dollar</option>
                    <option value="GBP">£ British Pound</option>
                    <option value="CHF">CHF Swiss Franc</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Seitenformat */}
          <div>
            <button
              onClick={() => toggleSection('layout')}
              className="w-full flex justify-between items-center py-2 hover:bg-gray-50 px-2 rounded"
            >
              <h4 className="font-semibold text-gray-900">Seitenformat & Abstände</h4>
              <span className={`transform transition ${expandedSection === 'layout' ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {expandedSection === 'layout' && (
              <div className="mt-4 space-y-4 ml-2">
                <div>
                  <label className="text-sm font-medium text-gray-700">Seitenausrichtung</label>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleChange('orientation', 'portrait')}
                      className={`flex-1 py-2 px-3 rounded border-2 ${
                        settings.orientation !== 'landscape'
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-300'
                      }`}
                    >
                      📄 Hochformat
                    </button>
                    <button
                      onClick={() => handleChange('orientation', 'landscape')}
                      className={`flex-1 py-2 px-3 rounded border-2 ${
                        settings.orientation === 'landscape'
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-300'
                      }`}
                    >
                      📋 Querformat
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Ränder: {settings.margins || 15}mm
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="30"
                    step="2"
                    value={settings.margins || 15}
                    onChange={e => handleChange('margins', parseInt(e.target.value))}
                    className="w-full mt-2"
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}