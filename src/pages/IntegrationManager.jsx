import React from 'react';
import DocumentIntegrationSetup from '../components/integrations/DocumentIntegrationSetup';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function IntegrationManager() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Integrationen</h1>
          <p className="text-gray-600">
            Verbinden Sie externe Systeme, um Ihre Dokumentenverwaltung zu optimieren
          </p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Verfügbare Integrationen</CardTitle>
            </CardHeader>
            <CardContent>
              <DocumentIntegrationSetup />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Integrationstypen</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-3">
              <div>
                <h4 className="font-medium">☁️ Cloud-Speicher</h4>
                <p className="text-gray-600 text-xs">Google Drive, Dropbox - Synchronisieren Sie Dokumente mit Cloud-Speichern</p>
              </div>
              <div>
                <h4 className="font-medium">📋 Projektmanagement</h4>
                <p className="text-gray-600 text-xs">Asana, Jira - Erstellen Sie Tasks für Genehmigungen und Benachrichtigungen</p>
              </div>
              <div>
                <h4 className="font-medium">📊 Accounting</h4>
                <p className="text-gray-600 text-xs">DATEV, Billomat, LexOffice, SevDesk - Synchronisieren Sie Rechnungen und Finanzdokumente</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}