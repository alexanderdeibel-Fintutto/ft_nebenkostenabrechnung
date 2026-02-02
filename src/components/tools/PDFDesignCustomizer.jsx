import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Palette, Image, Eye, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PDFDesignTemplates, { TEMPLATES } from './PDFDesignTemplates';
import PDFAdvancedSettings from './PDFAdvancedSettings';

const DEFAULT_COLORS = {
  primary: '#6366f1',
  secondary: '#f97316',
  accent: '#06b6d4'
};

const DEFAULT_WATERMARK = {
  text: 'ENTWURF',
  opacity: 0.1,
  angle: 45,
  enabled: false
};

export default function PDFDesignCustomizer({ onDesignChange }) {
  const [design, setDesign] = useState({
    colors: DEFAULT_COLORS,
    watermark: DEFAULT_WATERMARK,
    logoUrl: '',
    fontSize: 'medium',
    mobileOptimized: true
  });

  const [advancedSettings, setAdvancedSettings] = useState({
    showHeader: false,
    showFooter: false,
    showPageNumbers: true,
    font: 'Arial',
    baseFontSize: 11,
    language: 'de',
    orientation: 'portrait',
    margins: 15
  });

  const [preview, setPreview] = useState(false);

  useEffect(() => {
    // Load saved design preferences
    loadDesignPreferences();
  }, []);

  const loadDesignPreferences = async () => {
    try {
      const prefs = await base44.entities.UserPreferences.list();
      if (prefs.length > 0 && prefs[0].pdf_design) {
        setDesign(prev => ({ ...prev, ...prefs[0].pdf_design }));
      }
    } catch (err) {
      console.error('Error loading design prefs:', err);
    }
  };

  const handleColorChange = (key, value) => {
    const updated = {
      ...design,
      colors: { ...design.colors, [key]: value }
    };
    setDesign(updated);
    onDesignChange?.(updated);
  };

  const handleWatermarkChange = (key, value) => {
    const updated = {
      ...design,
      watermark: { ...design.watermark, [key]: value }
    };
    setDesign(updated);
    onDesignChange?.(updated);
  };

  const handleSaveDesign = async () => {
    try {
      await base44.auth.updateMe({ 
        pdf_design: design,
        pdf_advanced_settings: advancedSettings
      });
      alert('✅ Design & Einstellungen gespeichert!');
    } catch (err) {
      console.error('Error saving design:', err);
    }
  };

  const handleSelectTemplate = (template) => {
    setDesign(prev => ({
      ...prev,
      colors: template.colors
    }));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Design-Vorlagen */}
      <PDFDesignTemplates 
        onSelectTemplate={handleSelectTemplate}
        selectedTemplate={design}
      />

      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Benutzerdefiniertes Design
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Farben */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">Farben</h4>
            <div className="grid md:grid-cols-3 gap-4">
              {['primary', 'secondary', 'accent'].map(colorKey => (
                <div key={colorKey} className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 capitalize">
                    {colorKey === 'primary' ? 'Hauptfarbe' : colorKey === 'secondary' ? 'Sekundärfarbe' : 'Akzent'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={design.colors[colorKey]}
                      onChange={e => handleColorChange(colorKey, e.target.value)}
                      className="w-12 h-10 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={design.colors[colorKey]}
                      onChange={e => handleColorChange(colorKey, e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Logo */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <Image className="w-4 h-4" />
              Logo URL
            </label>
            <input
              type="text"
              value={design.logoUrl}
              onChange={e => setDesign({ ...design, logoUrl: e.target.value })}
              placeholder="https://example.com/logo.png"
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
            />
          </div>

          {/* Wasserzeichen */}
          <div className="space-y-3 p-4 bg-gray-50 rounded">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={design.watermark.enabled}
                onChange={e => handleWatermarkChange('enabled', e.target.checked)}
                id="watermark-enable"
                className="w-4 h-4"
              />
              <label htmlFor="watermark-enable" className="font-medium text-gray-900">
                Wasserzeichen aktivieren
              </label>
            </div>

            {design.watermark.enabled && (
              <div className="space-y-3 ml-6">
                <div>
                  <label className="text-sm text-gray-700">Text</label>
                  <input
                    type="text"
                    value={design.watermark.text}
                    onChange={e => handleWatermarkChange('text', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-700">
                    Transparenz: {Math.round(design.watermark.opacity * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={design.watermark.opacity}
                    onChange={e => handleWatermarkChange('opacity', parseFloat(e.target.value))}
                    className="w-full mt-2"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-700">
                    Winkel: {design.watermark.angle}°
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="5"
                    value={design.watermark.angle}
                    onChange={e => handleWatermarkChange('angle', parseInt(e.target.value))}
                    className="w-full mt-2"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Mobile Optimierung */}
          <div className="flex items-center gap-2 p-3 bg-blue-50 rounded border border-blue-200">
            <input
              type="checkbox"
              checked={design.mobileOptimized}
              onChange={e => setDesign({ ...design, mobileOptimized: e.target.checked })}
              id="mobile-opt"
              className="w-4 h-4"
            />
            <label htmlFor="mobile-opt" className="text-sm font-medium text-gray-900">
              Mobile-optimierte Ansicht (breitere Abstände, größere Schrift)
            </label>
          </div>

          {/* Preview & Save */}
          <div className="flex gap-2 pt-4 border-t border-gray-200">
            <Button
              onClick={() => setPreview(!preview)}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              {preview ? 'Vorschau schließen' : 'Vorschau anzeigen'}
            </Button>
            <Button
              onClick={handleSaveDesign}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
            >
              💾 Design speichern
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Erweiterte Einstellungen */}
      <PDFAdvancedSettings 
        settings={advancedSettings}
        onSettingsChange={setAdvancedSettings}
      />

      {/* Preview */}
      {preview && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card className="glass overflow-hidden">
            <CardHeader>
              <CardTitle>Vorschau</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="p-8 bg-white rounded border-2 border-gray-200 relative overflow-hidden"
                style={{
                  backgroundColor: '#fff',
                  position: 'relative'
                }}
              >
                {/* Wasserzeichen Vorschau */}
                {design.watermark.enabled && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: `translate(-50%, -50%) rotate(${design.watermark.angle}deg)`,
                      fontSize: '120px',
                      fontWeight: 'bold',
                      opacity: design.watermark.opacity,
                      color: design.colors.primary,
                      whiteSpace: 'nowrap',
                      pointerEvents: 'none'
                    }}
                  >
                    {design.watermark.text}
                  </div>
                )}

                {/* Content */}
                <div className="relative z-10 space-y-4">
                  {design.logoUrl && (
                    <img
                      src={design.logoUrl}
                      alt="Logo"
                      className="h-12 object-contain"
                    />
                  )}

                  <div
                    style={{
                      width: '100%',
                      height: '60px',
                      backgroundColor: design.colors.primary,
                      borderRadius: '8px'
                    }}
                  />

                  <h2 style={{ color: design.colors.primary }} className="text-2xl font-bold">
                    Mietrendite-Analyse
                  </h2>

                  <div className="space-y-2 text-gray-600">
                    <p>📍 Adresse: Musterstraße 123, 12345 Musterstadt</p>
                    <p>📅 Generiert: {new Date().toLocaleDateString('de-DE')}</p>
                  </div>

                  <div
                    className="mt-6 p-4 rounded"
                    style={{ backgroundColor: design.colors.secondary + '20' }}
                  >
                    <p style={{ color: design.colors.secondary }} className="font-bold">
                      Brutto-Rendite: 4,75%
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}