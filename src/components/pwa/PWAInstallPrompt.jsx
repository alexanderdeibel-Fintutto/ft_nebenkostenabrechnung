import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download, X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setShowPrompt(false);
    }
    setDeferredPrompt(null);
  };

  if (!showPrompt) return null;

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      exit={{ y: 100 }}
      className="fixed bottom-24 lg:bottom-0 left-0 right-0 z-40 p-4 bg-gradient-to-r from-purple-600 to-orange-500 text-white shadow-lg mx-4 rounded-lg lg:rounded-none"
    >
      <div className="flex items-center justify-between gap-4 max-w-2xl mx-auto">
        <div>
          <h3 className="font-semibold">App installieren</h3>
          <p className="text-sm opacity-90">Nutzen Sie FinTuttO überall - auch offline!</p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Button
            onClick={handleInstall}
            className="bg-white text-purple-600 hover:bg-gray-100 gap-2"
          >
            <Download className="w-4 h-4" />
            Installieren
          </Button>
          <Button
            onClick={() => setShowPrompt(false)}
            variant="ghost"
            className="text-white hover:bg-white/20"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}