import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Settings, Eye, Volume2, Type } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';

export default function AccessibilityPanel() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('a11y-settings');
    return saved ? JSON.parse(saved) : {
      dyslexiaFont: false,
      highContrast: false,
      largeText: false,
      screenReader: false
    };
  });

  const handleToggle = (key) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    setSettings(newSettings);
    localStorage.setItem('a11y-settings', JSON.stringify(newSettings));

    // Apply settings
    if (key === 'dyslexiaFont') {
      document.documentElement.style.fontFamily = newSettings.dyslexiaFont
        ? 'Dyslexie, sans-serif'
        : 'system-ui, -apple-system, sans-serif';
    }
    if (key === 'highContrast') {
      document.documentElement.classList.toggle('high-contrast');
    }
    if (key === 'largeText') {
      document.documentElement.style.fontSize = newSettings.largeText ? '18px' : '16px';
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        title="Barrierefreiheit"
      >
        <Eye className="w-4 h-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Barrierefreiheit</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Dyslexia Font */}
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded">
              <div className="flex items-center gap-3">
                <Type className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <div>
                  <div className="font-medium text-sm">Legastenie-Schrift</div>
                  <div className="text-xs text-gray-500">Speziell für Legastheniker</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.dyslexiaFont}
                onChange={() => handleToggle('dyslexiaFont')}
                className="w-5 h-5 rounded"
              />
            </div>

            {/* High Contrast */}
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <div>
                  <div className="font-medium text-sm">Hoher Kontrast</div>
                  <div className="text-xs text-gray-500">Bessere Sichtbarkeit</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.highContrast}
                onChange={() => handleToggle('highContrast')}
                className="w-5 h-5 rounded"
              />
            </div>

            {/* Large Text */}
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded">
              <div className="flex items-center gap-3">
                <Type className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <div>
                  <div className="font-medium text-sm">Große Schrift</div>
                  <div className="text-xs text-gray-500">Erhöhte Schriftgröße</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.largeText}
                onChange={() => handleToggle('largeText')}
                className="w-5 h-5 rounded"
              />
            </div>

            {/* Screen Reader */}
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded">
              <div className="flex items-center gap-3">
                <Volume2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <div>
                  <div className="font-medium text-sm">Screenreader-Modus</div>
                  <div className="text-xs text-gray-500">Optimiert für Screenreader</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.screenReader}
                onChange={() => handleToggle('screenReader')}
                className="w-5 h-5 rounded"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}