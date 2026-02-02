import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Cloud, Trash2, Plus, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import CloudStorageSetup from './CloudStorageSetup';
import ProjectManagementSetup from './ProjectManagementSetup';
import AccountingSetup from './AccountingSetup';

export default function DocumentIntegrationSetup() {
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedType, setSelectedType] = useState(null);

  useEffect(() => {
    loadIntegrations();
  }, []);

  const loadIntegrations = async () => {
    try {
      const intgs = await base44.entities.DocumentIntegration.list();
      setIntegrations(intgs || []);
    } catch (error) {
      console.error('Error loading integrations:', error);
      toast.error('Fehler beim Laden der Integrationen');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id, isActive) => {
    try {
      await base44.entities.DocumentIntegration.update(id, { is_active: !isActive });
      loadIntegrations();
      toast.success(isActive ? 'Integration deaktiviert' : 'Integration aktiviert');
    } catch (error) {
      console.error('Error toggling integration:', error);
      toast.error('Fehler beim Aktualisieren');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Diese Integration wirklich löschen?')) return;
    try {
      await base44.entities.DocumentIntegration.delete(id);
      setIntegrations(integrations.filter(i => i.id !== id));
      toast.success('Integration gelöscht');
    } catch (error) {
      console.error('Error deleting integration:', error);
      toast.error('Fehler beim Löschen');
    }
  };

  const integrationLabels = {
    google_drive: 'Google Drive',
    dropbox: 'Dropbox',
    asana: 'Asana',
    jira: 'Jira',
    accounting_software: 'Accounting-Software'
  };

  const setupComponents = {
    google_drive: CloudStorageSetup,
    dropbox: CloudStorageSetup,
    asana: ProjectManagementSetup,
    jira: ProjectManagementSetup,
    accounting_software: AccountingSetup
  };

  if (loading) {
    return <div className="text-gray-500 text-sm">Wird geladen...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm">Externe Integrationen</h3>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1">
              <Plus className="w-3 h-3" />
              Integration hinzufügen
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Integration hinzufügen</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(integrationLabels).map(([type, label]) => {
                const SetupComponent = setupComponents[type];
                return (
                  <Dialog key={type} open={selectedType === type} onOpenChange={(open) => {
                    if (open) setSelectedType(type);
                    else setSelectedType(null);
                  }}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="h-auto flex flex-col gap-1 py-3">
                        <Cloud className="w-4 h-4" />
                        <span className="text-xs">{label}</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{label} einrichten</DialogTitle>
                      </DialogHeader>
                      {selectedType && SetupComponent && (
                        <SetupComponent
                          integrationType={type}
                          onSuccess={() => {
                            setShowAddDialog(false);
                            setSelectedType(null);
                            loadIntegrations();
                          }}
                        />
                      )}
                    </DialogContent>
                  </Dialog>
                );
              })}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {integrations.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500 text-sm">
            <Cloud className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>Keine Integrationen konfiguriert</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {integrations.map(integration => (
            <Card key={integration.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-sm">{integration.name}</h4>
                      <Badge variant="outline" className="text-xs">
                        {integrationLabels[integration.integration_type]}
                      </Badge>
                      {integration.is_active ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={integration.sync_documents}
                          readOnly
                          className="w-3 h-3"
                        />
                        Dokumente synchronisieren
                      </label>
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={integration.sync_approvals}
                          readOnly
                          className="w-3 h-3"
                        />
                        Genehmigungen senden
                      </label>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Switch
                      checked={integration.is_active}
                      onCheckedChange={() => handleToggle(integration.id, integration.is_active)}
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8 text-red-600"
                      onClick={() => handleDelete(integration.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}