import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Cloud, CheckCircle, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

export default function RecentSyncWidget() {
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIntegrations();
    const interval = setInterval(loadIntegrations, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const loadIntegrations = async () => {
    try {
      const integrationsList = await base44.entities.DocumentIntegration.list();
      setIntegrations(integrationsList || []);
    } catch (error) {
      console.error('Error loading integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (integration) => {
    if (!integration.last_sync) return null;
    if (integration.error_log && integration.error_log.length > 0) {
      return <AlertCircle className="w-4 h-4 text-red-500" />;
    }
    return <CheckCircle className="w-4 h-4 text-green-500" />;
  };

  const getIntegrationName = (type) => {
    const names = {
      google_drive: 'Google Drive',
      dropbox: 'Dropbox',
      asana: 'Asana',
      jira: 'Jira',
      accounting_software: 'Buchhaltung'
    };
    return names[type] || type;
  };

  if (loading) {
    return <Card><CardContent className="py-6 text-center text-gray-500 text-sm">Wird geladen...</CardContent></Card>;
  }

  const activeSyncs = integrations.filter(i => i.is_active && i.last_sync);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cloud className="w-4 h-4" />
          Kürzliche Synchronisierungen
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activeSyncs.length === 0 ? (
          <div className="text-center text-gray-500 text-sm py-8">
            Keine aktiven Synchronisierungen
          </div>
        ) : (
          <div className="space-y-3">
            {activeSyncs.slice(0, 5).map(integration => (
              <div key={integration.id} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {getStatusIcon(integration)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{integration.name}</p>
                    <p className="text-xs text-gray-500">
                      {getIntegrationName(integration.integration_type)}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-gray-600 text-right flex-shrink-0">
                  {integration.last_sync && (
                    <p>vor {formatDistanceToNow(new Date(integration.last_sync), { locale: de })}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}