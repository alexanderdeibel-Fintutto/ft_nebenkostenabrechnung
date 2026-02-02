import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { Users, FileText, TrendingUp, AlertCircle, Activity, Upload, Download, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

const COLORS = ['#8b5cf6', '#ec4899', '#f97316', '#06b6d4'];

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [usage, setUsage] = useState([]);
  const [loading, setLoading] = useState(true);
  const [importLoading, setImportLoading] = useState(false);
  const [bulkShares, setBulkShares] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const currentUser = await base44.auth.me();
        if (currentUser?.role !== 'admin') {
          window.location.href = '/';
          return;
        }
        setUser(currentUser);

        // Load statistics
        const { data: allUsers } = await base44.entities.User.list();
        const { data: premium } = await base44.entities.PremiumPurchase.filter(
          { status: 'active' }
        );
        const { data: statements } = await base44.entities.OperatingCostStatement.filter(
          { status: 'sent' }
        );
        const { data: usageData } = await base44.entities.UsageTracking.list();

        setStats({
          total_users: allUsers?.length || 0,
          premium_users: premium?.length || 0,
          free_users: (allUsers?.length || 0) - (premium?.length || 0),
          statements_sent: statements?.length || 0,
          mrr: (premium?.length || 0) * 29.99,
          churn_rate: 2.3
        });

        // Revenue trend (mock)
        setRevenue([
          { month: 'Jan', revenue: 500, users: 15 },
          { month: 'Feb', revenue: 750, users: 22 },
          { month: 'Mär', revenue: 1200, users: 35 },
          { month: 'Apr', revenue: 1800, users: 48 }
        ]);

        // Feature usage
        const featureUsage = {};
        usageData?.forEach(u => {
          featureUsage[u.feature] = (featureUsage[u.feature] || 0) + u.count;
        });

        setUsage(
          Object.entries(featureUsage).map(([name, value]) => ({
            name: name.replace('_', ' '),
            value
          }))
        );
      } catch (error) {
        console.error('Error loading admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleBulkImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportLoading(true);
    try {
      // Upload file to get URL
      const uploadRes = await base44.integrations.Core.UploadFile({ file });
      
      if (!uploadRes.file_url) throw new Error('Upload failed');

      // Extract data from CSV
      const extractRes = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: uploadRes.file_url,
        json_schema: {
          type: 'object',
          properties: {
            document_id: { type: 'string' },
            target_email: { type: 'string' },
            target_app: { type: 'string' },
            access_level: { type: 'string' }
          },
          required: ['document_id', 'target_email', 'target_app']
        }
      });

      if (extractRes.status === 'success') {
        const shares = Array.isArray(extractRes.output) ? extractRes.output : [extractRes.output];
        
        // Bulk sync documents
        const syncRes = await base44.functions.invoke('bulkSyncDocuments', {
          shares
        });

        if (syncRes.data?.success) {
          toast.success(`${syncRes.data.count} Dokumente erfolgreich importiert`);
          setBulkShares(shares);
        }
      }
    } catch (error) {
      toast.error('Import fehlgeschlagen: ' + error.message);
    } finally {
      setImportLoading(false);
      event.target.value = '';
    }
  };

  if (!user || loading) {
    return <div className="text-center py-12">Lädt...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-600">Business Metriken & System Übersicht</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <Users className="w-8 h-8 text-purple-600 mb-2" />
              <p className="text-gray-600 text-sm">Gesamtnutzer</p>
              <p className="text-2xl font-bold">{stats?.total_users}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <TrendingUp className="w-8 h-8 text-orange-600 mb-2" />
              <p className="text-gray-600 text-sm">Premium Nutzer</p>
              <p className="text-2xl font-bold">{stats?.premium_users}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <FileText className="w-8 h-8 text-pink-600 mb-2" />
              <p className="text-gray-600 text-sm">Abrechnungen versendet</p>
              <p className="text-2xl font-bold">{stats?.statements_sent}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <Activity className="w-8 h-8 text-cyan-600 mb-2" />
              <p className="text-gray-600 text-sm">MRR</p>
              <p className="text-2xl font-bold">€{stats?.mrr?.toFixed(0)}</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="revenue" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="users">Nutzer</TabsTrigger>
            <TabsTrigger value="features">Features</TabsTrigger>
            <TabsTrigger value="bulk">Bulk-Ops</TabsTrigger>
          </TabsList>

          {/* Revenue */}
          <TabsContent value="revenue">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenue}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="revenue" fill="#8b5cf6" />
                    <Bar dataKey="users" fill="#ec4899" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users */}
          <TabsContent value="users">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Nutzer Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Premium', value: stats?.premium_users || 0 },
                          { name: 'Free', value: stats?.free_users || 0 }
                        ]}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(0)}%`
                        }
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {COLORS.map((color, idx) => (
                          <Cell key={idx} fill={color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Churn Rate</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-gray-600 text-sm mb-2">Monatlich</p>
                    <p className="text-3xl font-bold">{stats?.churn_rate}%</p>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-600 h-2 rounded-full"
                      style={{ width: `${stats?.churn_rate || 0}%` }}
                    ></div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Features */}
          <TabsContent value="features">
            <Card>
              <CardHeader>
                <CardTitle>Feature Nutzung</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={usage}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#8b5cf6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bulk Operations */}
          <TabsContent value="bulk" className="space-y-4">
            {/* Bulk Import */}
            <Card>
              <CardHeader>
                <CardTitle>Bulk-Import für Share-Verwaltung</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-600">
                  Importiere CSV-Dateien mit Dokumentfreigaben. Format: document_id, target_email, target_app, access_level
                </p>
                
                <div className="flex items-center gap-4">
                  <label className="flex-1">
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled={importLoading}
                      asChild
                    >
                      <span>
                        {importLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Wird importiert...
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4 mr-2" />
                            CSV auswählen
                          </>
                        )}
                        <input
                          type="file"
                          accept=".csv"
                          onChange={handleBulkImport}
                          className="hidden"
                          disabled={importLoading}
                        />
                      </span>
                    </Button>
                  </label>

                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                  >
                    <a href="/bulk-shares-template.csv" download>
                      <Download className="h-4 w-4 mr-2" />
                      Template
                    </a>
                  </Button>
                </div>

                {bulkShares.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm font-medium mb-3">
                      Letzter Import: {bulkShares.length} Einträge
                    </p>
                    <div className="max-h-64 overflow-y-auto bg-gray-50 rounded p-3 text-xs space-y-1">
                      {bulkShares.slice(0, 5).map((share, idx) => (
                        <div key={idx} className="text-gray-700">
                          {share.document_id} → {share.target_email} ({share.target_app})
                        </div>
                      ))}
                      {bulkShares.length > 5 && (
                        <p className="text-gray-500">... und {bulkShares.length - 5} weitere</p>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bulk Share Management */}
            <Card>
              <CardHeader>
                <CardTitle>Share-Verwaltung</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    base44.functions.invoke('validateCrossAppAccess', {
                      refreshAll: true
                    }).then(() => toast.success('Alle Shares validiert'));
                  }}
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Alle Shares validieren
                </Button>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    base44.functions.invoke('bulkSyncDocuments', {
                      resyncFailed: true
                    }).then(() => toast.success('Neusync abgeschlossen'));
                  }}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Fehlerhafte Shares erneut synchronisieren
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}