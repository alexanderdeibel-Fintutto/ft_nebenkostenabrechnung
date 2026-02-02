import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, FileText, CheckCircle2, AlertCircle, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { base44 } from '@/api/base44Client';

export default function GDPRComplianceReport() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  const generateReport = async () => {
    setLoading(true);
    try {
      const { data } = await base44.functions.invoke('generateGDPRReport', {
        includeAuditLog: true,
        includeDeletionLog: true,
        includeConsentLog: true
      });

      setReports(prev => [...prev, {
        id: Date.now(),
        generatedAt: new Date(),
        ...data
      }]);
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async (reportId) => {
    try {
      const { data } = await base44.functions.invoke('exportGDPRReport', {
        reportId,
        format: 'pdf'
      });

      const link = document.createElement('a');
      link.href = data.downloadUrl;
      link.download = `GDPR-Report-${reportId}.pdf`;
      link.click();
    } catch (error) {
      console.error('Failed to download report:', error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">DSGVO Compliance Report</h2>
          <p className="text-xs text-gray-600 mt-0.5">
            Automatische Audit-Berichte und Datenschutz-Dokumentation
          </p>
        </div>
        <Button onClick={generateReport} disabled={loading} className="text-xs h-8">
          {loading ? 'Generiert...' : 'Bericht erstellen'}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview" className="text-xs">Übersicht</TabsTrigger>
          <TabsTrigger value="reports" className="text-xs">Berichte ({reports.length})</TabsTrigger>
          <TabsTrigger value="settings" className="text-xs">Einstellungen</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Card>
              <CardContent className="p-3">
                <p className="text-xs text-gray-600">Aktive Freigaben</p>
                <p className="text-2xl font-bold">24</p>
                <Badge variant="outline" className="text-xs mt-1">Konsistent</Badge>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <p className="text-xs text-gray-600">Datenschutz-Anfragen</p>
                <p className="text-2xl font-bold">3</p>
                <Badge className="text-xs mt-1 bg-green-600">Gelöst</Badge>
              </CardContent>
            </Card>
          </div>

          {/* Compliance Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Audit-Trend (30 Tage)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={[
                  { day: 'Mo', events: 12 },
                  { day: 'Di', events: 19 },
                  { day: 'Mi', events: 15 },
                  { day: 'Do', events: 25 },
                  { day: 'Fr', events: 22 },
                  { day: 'Sa', events: 8 },
                  { day: 'So', events: 5 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="events" stroke="#8b5cf6" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Checklist */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">DSGVO Anforderungen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {[
                { label: 'Datenschutzerklärung', done: true },
                { label: 'Consent Management', done: true },
                { label: 'Audit Logging', done: true },
                { label: 'Right to be forgotten', done: true },
                { label: 'Data Portability', done: true },
                { label: 'Privacy by Design', done: false }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  {item.done ? (
                    <CheckCircle2 className="h-3 w-3 text-green-600 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="h-3 w-3 text-yellow-600 flex-shrink-0" />
                  )}
                  <span className={item.done ? 'text-gray-700' : 'text-yellow-700'}>
                    {item.label}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports */}
        <TabsContent value="reports" className="space-y-2">
          {reports.length > 0 ? (
            reports.map(report => (
              <Card key={report.id}>
                <CardContent className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-xs font-medium flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        GDPR Report #{report.id}
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {report.generatedAt?.toLocaleDateString('de-DE')}
                      </p>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        <Badge variant="outline" className="text-xs">
                          {report.totalEvents} Events
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {report.users} Users
                        </Badge>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => downloadReport(report.id)}
                      className="h-7"
                    >
                      <Download className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-6 text-gray-500 text-xs">
              Noch keine Berichte erstellt
            </div>
          )}
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings" className="space-y-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Automatische Berichte</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <label>Tägliche Reports</label>
                <input type="checkbox" defaultChecked className="w-4 h-4" />
              </div>
              <div className="flex items-center justify-between">
                <label>Wöchentliche Reports</label>
                <input type="checkbox" defaultChecked className="w-4 h-4" />
              </div>
              <div className="flex items-center justify-between">
                <label>Email-Benachrichtigungen</label>
                <input type="checkbox" defaultChecked className="w-4 h-4" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Datenspeicherung</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div>
                <label className="block text-gray-600 mb-1">
                  Audit Logs Aufbewahrung
                </label>
                <select className="w-full px-2 py-1 border rounded text-xs">
                  <option>6 Monate</option>
                  <option>1 Jahr</option>
                  <option>2 Jahre</option>
                  <option>3 Jahre</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}