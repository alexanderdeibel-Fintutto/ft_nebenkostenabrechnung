import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AIMonthlySpendingWidget from '@/components/dashboard/AIMonthlySpendingWidget';
import AITopFeaturesWidget from '@/components/dashboard/AITopFeaturesWidget';
import AICacheHitRateWidget from '@/components/dashboard/AICacheHitRateWidget';
import { AIBudgetOverview } from '@/components/ai/AIBudgetOverview';
import AISystemPromptManager from '@/components/admin/AISystemPromptManager';
import AIWorkflowRuleManager from '@/components/admin/AIWorkflowRuleManager';
import AdminReportingDashboard from '@/components/admin/AdminReportingDashboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

export default function AdminDashboardPersonalized() {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      if (currentUser?.role === 'admin') {
        const settingsList = await base44.asServiceRole.entities.AISettings.list();
        setSettings(settingsList?.[0]);
      }
    } catch (error) {
      console.error('Load error:', error);
    }
  }

  if (!user) return <div className="p-6">Lädt...</div>;
  if (user.role !== 'admin') return <div className="p-6">Zugriff verweigert</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">🎛️ Admin-Dashboard</h1>

      {settings && !settings.is_enabled && (
        <Alert className="mb-6 border-red-300 bg-red-50">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <AlertDescription className="text-red-900">
            ⚠️ AI-Features sind deaktiviert. Status: {settings.api_status}
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Übersicht</TabsTrigger>
          <TabsTrigger value="reports">Berichte</TabsTrigger>
          <TabsTrigger value="prompts">System-Prompts</TabsTrigger>
          <TabsTrigger value="workflows">Workflows</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <AIBudgetOverview />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <AIMonthlySpendingWidget />
            <AITopFeaturesWidget />
            <AICacheHitRateWidget />
          </div>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports">
          <AdminReportingDashboard />
        </TabsContent>

        {/* Prompts Tab */}
        <TabsContent value="prompts">
          <AISystemPromptManager />
        </TabsContent>

        {/* Workflows Tab */}
        <TabsContent value="workflows">
          <AIWorkflowRuleManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}