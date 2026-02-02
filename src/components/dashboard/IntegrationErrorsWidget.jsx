import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { AlertTriangle, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function IntegrationErrorsWidget() {
  const [integrations, setIntegrations] = useState([]);
  const [totalErrors, setTotalErrors] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadErrors();
    const interval = setInterval(loadErrors, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadErrors = async () => {
    try {
      const integrationsList = await base44.entities.DocumentIntegration.list();
      
      let errorCount = 0;
      integrationsList.forEach(int => {
        if (int.error_log && int.error_log.length > 0) {
          errorCount += int.error_log.length;
        }
      });

      setIntegrations(integrationsList?.filter(i => i.error_log?.length > 0) || []);
      setTotalErrors(errorCount);
    } catch (error) {
      console.error('Error loading integration errors:', error);
    } finally {
      setLoading(false);
    }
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

  return (
    <Card className={totalErrors > 0 ? 'border-red-200 bg-red-50' : ''}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            {totalErrors > 0 ? (
              <AlertTriangle className="w-4 h-4 text-red-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-green-600" />
            )}
            Integrationsfehler
          </CardTitle>
          {totalErrors > 0 && (
            <Badge variant="destructive" className="text-lg px-3 py-1">{totalErrors}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {totalErrors === 0 ? (
          <div className="text-center text-gray-600 text-sm py-8">
            ✓ Alle Integrationen funktionieren einwandfrei
          </div>
        ) : (
          <div className="space-y-3">
            {integrations.map(integration => (
              <div key={integration.id} className="bg-white p-3 rounded border border-red-200">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-sm">{integration.name}</p>
                    <p className="text-xs text-gray-600">{getIntegrationName(integration.integration_type)}</p>
                  </div>
                  <Badge variant="destructive" className="text-xs">
                    {integration.error_log.length} Fehler
                  </Badge>
                </div>
                <div className="space-y-1">
                  {integration.error_log.slice(-2).map((error, idx) => (
                    <p key={idx} className="text-xs text-red-600 bg-red-100 p-1 rounded">
                      {error.error.substring(0, 60)}...
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}