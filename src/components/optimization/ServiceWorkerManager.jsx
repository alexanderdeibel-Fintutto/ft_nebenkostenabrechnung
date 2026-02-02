import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

export default function ServiceWorkerManager() {
  const [registration, setRegistration] = useState(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((reg) => {
        setRegistration(reg);
        
        // Check for updates
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setUpdateAvailable(true);
            }
          });
        });
      });
    }
  }, []);

  const handleUpdate = () => {
    if (registration && registration.waiting) {
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      window.location.reload();
    }
  };

  if (!registration) {
    return null;
  }

  if (updateAvailable) {
    return (
      <Card className="fixed bottom-4 right-4 z-50 border-purple-200 shadow-lg">
        <CardContent className="p-4 flex items-center gap-3">
          <RefreshCw className="h-5 w-5 text-purple-600" />
          <div className="flex-1">
            <p className="text-sm font-semibold">Update verfügbar</p>
            <p className="text-xs text-gray-600">Eine neue Version ist bereit</p>
          </div>
          <Button onClick={handleUpdate} size="sm">
            Aktualisieren
          </Button>
        </CardContent>
      </Card>
    );
  }

  return null;
}