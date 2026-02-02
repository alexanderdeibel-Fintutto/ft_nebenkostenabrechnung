import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

export default function CloudStorageSetup({ integrationType, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    sync_documents: false
  });

  const handleConnect = async () => {
    setLoading(true);
    try {
      // Request OAuth authorization for Google Drive
      if (integrationType === 'google_drive') {
        await base44.request_oauth_authorization({
          integration_type: 'googledrive',
          reason: 'Um Dokumente mit Google Drive zu synchronisieren',
          scopes: ['https://www.googleapis.com/auth/drive.file']
        });
      }

      // Create integration
      await base44.entities.DocumentIntegration.create({
        integration_type: integrationType,
        name: integrationType === 'google_drive' ? 'Google Drive' : 'Dropbox',
        config: config,
        sync_documents: config.sync_documents,
        is_active: true
      });

      toast.success('Integration erfolgreich erstellt');
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Integration error:', error);
      toast.error('Fehler beim Einrichten der Integration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 p-4">
      <div>
        <label className="flex items-center gap-2 text-sm font-medium mb-2">
          <input
            type="checkbox"
            checked={config.sync_documents}
            onChange={(e) => setConfig({ ...config, sync_documents: e.target.checked })}
            className="w-4 h-4"
          />
          Dokumente automatisch hochladen
        </label>
        <p className="text-xs text-gray-500">Neue Dokumente werden automatisch mit dem Cloud-Speicher synchronisiert</p>
      </div>

      <Button onClick={handleConnect} disabled={loading} className="w-full">
        {loading ? 'Wird verbunden...' : 'Verbinden'}
      </Button>
    </div>
  );
}