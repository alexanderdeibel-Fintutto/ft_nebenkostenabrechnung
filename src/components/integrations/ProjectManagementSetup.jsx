import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

export default function ProjectManagementSetup({ integrationType, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    api_key: '',
    project_id: '',
    sync_approvals: false
  });

  const labels = {
    asana: 'Asana API-Schlüssel',
    jira: 'Jira API-Token'
  };

  const placeholders = {
    asana: 'Asana Personal Access Token',
    jira: 'Jira API Token'
  };

  const handleConnect = async () => {
    if (!config.api_key || !config.project_id) {
      toast.error('Bitte füllen Sie alle Felder aus');
      return;
    }

    setLoading(true);
    try {
      await base44.entities.DocumentIntegration.create({
        integration_type: integrationType,
        name: integrationType === 'asana' ? 'Asana' : 'Jira',
        config: {
          api_key: config.api_key,
          project_id: config.project_id
        },
        sync_approvals: config.sync_approvals,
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
        <label className="block text-sm font-medium mb-1">{labels[integrationType]}</label>
        <Input
          type="password"
          value={config.api_key}
          onChange={(e) => setConfig({ ...config, api_key: e.target.value })}
          placeholder={placeholders[integrationType]}
          className="text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Projekt-ID</label>
        <Input
          value={config.project_id}
          onChange={(e) => setConfig({ ...config, project_id: e.target.value })}
          placeholder="z.B. 123456789"
          className="text-sm"
        />
      </div>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={config.sync_approvals}
          onChange={(e) => setConfig({ ...config, sync_approvals: e.target.checked })}
          className="w-4 h-4"
        />
        Genehmigungen als Tasks erstellen
      </label>

      <Button onClick={handleConnect} disabled={loading} className="w-full">
        {loading ? 'Wird verbunden...' : 'Verbinden'}
      </Button>
    </div>
  );
}