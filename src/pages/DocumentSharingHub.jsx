import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import SavedCalculationsWithShares from '../components/documents/SavedCalculationsWithShares';
import ShareOperationsPanel from '../components/documents/ShareOperationsPanel';
import ShareAnalyticsDashboard from '../components/documents/ShareAnalyticsDashboard';
import AdvancedAnalyticsDashboard from '../components/documents/AdvancedAnalyticsDashboard';
import ShareActivityTimeline from '../components/documents/ShareActivityTimeline';
import ShareReportExporter from '../components/documents/ShareReportExporter';
import GDPRComplianceReport from '../components/documents/GDPRComplianceReport';
import PermissionTemplateManager from '../components/documents/PermissionTemplateManager';
import DocumentOrganization from '../components/documents/DocumentOrganization';
import ShareUsageTracker from '../components/documents/ShareUsageTracker';
import { Share2, BarChart3, Shield, FileText, Clock } from 'lucide-react';

export default function DocumentSharingHub() {
  const [documents, setDocuments] = useState([]);
  const [shares, setShares] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const docsResponse = await base44.entities.Document.list();
      setDocuments(docsResponse || []);

      const sharesResponse = await base44.entities.Document.filter({
        shared_email: { $exists: true }
      });
      setShares(sharesResponse || []);

      const logsResponse = await base44.entities.AccessAuditLog.list();
      setAuditLogs(logsResponse || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">Lade Daten...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Share2 className="h-6 w-6 text-purple-600" />
            <h1 className="text-2xl font-bold">Dokumenten-Sharing Hub</h1>
          </div>
          <p className="text-sm text-gray-600">
            Verwalte Dokumentfreigaben, Berechtigungen, Analytics und Compliance in einem zentralen Ort
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          <Card>
            <CardContent className="p-3">
              <p className="text-xs text-gray-600">Dokumente</p>
              <p className="text-2xl font-bold">{documents.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3">
              <p className="text-xs text-gray-600">Freigaben</p>
              <p className="text-2xl font-bold">{shares.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3">
              <p className="text-xs text-gray-600">Aktive</p>
              <p className="text-2xl font-bold">{shares.filter(s => s.access_status === 'active').length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3">
              <p className="text-xs text-gray-600">Zugriffe</p>
              <p className="text-2xl font-bold">{auditLogs.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3">
              <p className="text-xs text-gray-600">Nutzer</p>
              <p className="text-2xl font-bold">{new Set(auditLogs.map(l => l.user_email)).size}</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="documents" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="documents" className="text-xs">
              <FileText className="h-3 w-3 mr-1" />
              <span className="hidden sm:inline">Dokumente</span>
            </TabsTrigger>
            <TabsTrigger value="shares" className="text-xs">
              <Share2 className="h-3 w-3 mr-1" />
              <span className="hidden sm:inline">Freigaben</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs">
              <BarChart3 className="h-3 w-3 mr-1" />
              <span className="hidden sm:inline">Analytics</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="text-xs">
              <Shield className="h-3 w-3 mr-1" />
              <span className="hidden sm:inline">Sicherheit</span>
            </TabsTrigger>
            <TabsTrigger value="timeline" className="text-xs">
              <Clock className="h-3 w-3 mr-1" />
              <span className="hidden sm:inline">Timeline</span>
            </TabsTrigger>
          </TabsList>

          {/* Documents Tab */}
          <TabsContent value="documents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Dokumentenverwaltung</CardTitle>
              </CardHeader>
              <CardContent>
                <DocumentOrganization documents={documents} onUpdate={() => loadData()} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Shares Tab */}
          <TabsContent value="shares" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Freigaben verwalten</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ShareOperationsPanel
                      shares={shares}
                      onUpdate={() => loadData()}
                      onDelete={() => loadData()}
                    />
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-3">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Berechtigungsvorlagen</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PermissionTemplateManager />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Export</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ShareReportExporter shares={shares} logs={auditLogs} />
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Standard Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <ShareAnalyticsDashboard />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Nutzungs-Tracking</CardTitle>
                </CardHeader>
                <CardContent>
                  <ShareUsageTracker shares={shares} accessLogs={auditLogs} />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Advanced Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <AdvancedAnalyticsDashboard shares={shares} logs={auditLogs} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">GDPR & Compliance</CardTitle>
              </CardHeader>
              <CardContent>
                <GDPRComplianceReport />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Aktivitätsverlauf</CardTitle>
              </CardHeader>
              <CardContent>
                <ShareActivityTimeline logs={auditLogs} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}