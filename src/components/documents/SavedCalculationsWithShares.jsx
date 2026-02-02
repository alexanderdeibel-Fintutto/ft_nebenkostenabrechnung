import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Share2, Eye, Settings } from 'lucide-react';
import SavedCalculations from './SavedCalculations';
import ShareOperationsPanel from './ShareOperationsPanel';
import ShareAnalyticsDashboard from './ShareAnalyticsDashboard';
import ShareUsageTracker from './ShareUsageTracker';
import AccessAuditLogViewer from './AccessAuditLogViewer';
import { base44 } from '@/api/base44Client';

export default function SavedCalculationsWithShares() {
  const [documents, setDocuments] = useState([]);
  const [shares, setShares] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('documents');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load documents
      const docsResponse = await base44.entities.Document.list();
      setDocuments(docsResponse || []);

      // Load shares
      const sharesResponse = await base44.entities.Document.filter({
        shared_email: { $exists: true }
      });
      setShares(sharesResponse || []);

      // Load audit logs
      const logsResponse = await base44.entities.AccessAuditLog.list();
      setAuditLogs(logsResponse || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleShareUpdate = async (shareIds, data) => {
    try {
      for (const id of shareIds) {
        await base44.asServiceRole.entities.Document.update(id, data);
      }
      await loadData();
    } catch (error) {
      console.error('Failed to update shares:', error);
    }
  };

  const handleShareDelete = async (shareIds) => {
    try {
      for (const id of shareIds) {
        await base44.asServiceRole.entities.Document.update(id, {
          shared_email: null,
          access_token: null
        });
      }
      await loadData();
    } catch (error) {
      console.error('Failed to delete shares:', error);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Lade Daten...</div>;
  }

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="documents">Dokumente</TabsTrigger>
          <TabsTrigger value="shares">Freigaben ({shares.length})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="audit">Audit</TabsTrigger>
        </TabsList>

        {/* Dokumente Tab */}
        <TabsContent value="documents" className="space-y-4">
          <SavedCalculations />
        </TabsContent>

        {/* Freigaben Tab */}
        <TabsContent value="shares" className="space-y-4">
          <ShareOperationsPanel
            shares={shares}
            onUpdate={handleShareUpdate}
            onDelete={handleShareDelete}
          />
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <ShareAnalyticsDashboard />
          <ShareUsageTracker shares={shares} accessLogs={auditLogs} />
        </TabsContent>

        {/* Audit Tab */}
        <TabsContent value="audit" className="space-y-4">
          <AccessAuditLogViewer logs={auditLogs} />
        </TabsContent>
      </Tabs>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-2">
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
            <p className="text-xs text-gray-600">Zugriffe</p>
            <p className="text-2xl font-bold">{auditLogs.length}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}