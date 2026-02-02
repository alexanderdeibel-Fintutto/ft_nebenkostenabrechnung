import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function AccountingSetup({ integrationType, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    system: '',
    api_key: '',
    sync_invoices: false
  });

  const accountingSystems = [
    { value: 'datev', label: 'DATEV' },
    { value: 'billomat', label: 'Billomat' },
    { value: 'lexoffice', label: 'LexOffice' },
    { value: 'sevdesk', label: 'SevDesk' }
  ];

  const handleConnect = async () => {
    if (!config.system || !config.api_key) {
      toast.error('Bitte füllen Sie alle Felder aus');
      return;
    }

    setLoading(true);
    try {
      await base44.entities.DocumentIntegration.create({
        integration_type: integrationType,
        name: `${config.system.toUpperCase()} Accounting`,
        config: {
          system: config.system,
          api_key: config.api_key
        },
        sync_documents: true,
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
        <label className="block text-sm font-medium mb-1">Accounting-System</label>
        <Select value={config.system} onValueChange={(value) => setConfig({ ...config, system: value })}>
          <SelectTrigger className="text-sm">
            <SelectValue placeholder="Wählen Sie ein System" />
          </SelectTrigger>
          <SelectContent>
            {accountingSystems.map(sys => (
              <SelectItem key={sys.value} value={sys.value}>
                {sys.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">API-Schlüssel</label>
        <Input
          type="password"
          value={config.api_key}
          onChange={(e) => setConfig({ ...config, api_key: e.target.value })}
          placeholder="API-Schlüssel eingeben"
          className="text-sm"
        />
      </div>

      <p className="text-xs text-gray-500">
        Rechnungen und Finanzdokumente werden automatisch mit Ihrem Accounting-System synchronisiert
      </p>

      <Button onClick={handleConnect} disabled={loading} className="w-full">
        {loading ? 'Wird verbunden...' : 'Verbinden'}
      </Button>
    </div>
  );
}