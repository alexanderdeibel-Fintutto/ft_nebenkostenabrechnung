import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { AIBudgetOverview } from '../components/ai/AIBudgetOverview';
import { AITestWidget } from '../components/ai/AITestWidget';
import { AIUsageChart } from '../components/ai/AIUsageChart';
import AIFeatureAnalytics from '../components/ai/AIFeatureAnalytics';
import AIModelBenchmark from '../components/ai/AIModelBenchmark';
import AIExportButton from '../components/ai/AIExportButton';
import OCRUploader from '../components/ai/OCRUploader';
import { toast } from 'sonner';
import { Loader2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

const MODEL_OPTIONS = [
  { value: "claude-haiku-3-5-20241022", label: "Haiku", description: "Schnell & günstig - ideal für einfache Aufgaben" },
  { value: "claude-sonnet-4-20250514", label: "Sonnet", description: "Ausgewogen - beste Wahl für die meisten Aufgaben", recommended: true },
  { value: "claude-opus-4-20250514", label: "Opus", description: "Höchste Qualität - für komplexe Analysen" },
];

const SUBSCRIPTION_TIERS = ["free", "starter", "pro", "business"];

export default function AISettings() {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingApi, setTestingApi] = useState(false);
  const [apiStatus, setApiStatus] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const currentUser = await base44.auth.me();
      if (currentUser?.role !== 'admin') {
        toast.error('Nur Administratoren dürfen diese Seite sehen');
        window.location.href = '/';
        return;
      }
      setUser(currentUser);
      loadData();
      checkApiStatus();
    } catch (error) {
      toast.error('Authentifizierung fehlgeschlagen');
      window.location.href = '/';
    }
  }

  async function loadData() {
    try {
      const [settingsList, featuresList] = await Promise.all([
        base44.entities.AISettings.list(),
        base44.entities.AIFeatureConfig.list(),
      ]);

      setSettings(settingsList?.[0] || createDefaultSettings());
      setFeatures(featuresList || []);
    } catch (error) {
      console.error("Failed to load AI settings:", error);
      toast.error("Fehler beim Laden der Einstellungen");
    } finally {
      setLoading(false);
    }
  }

  async function checkApiStatus() {
    try {
      const settingsList = await base44.entities.AISettings.list();
      const currentSettings = settingsList?.[0];
      if (currentSettings) {
        setApiStatus(currentSettings.api_status || 'unknown');
      }
    } catch (error) {
      setApiStatus('error');
    }
  }

  function createDefaultSettings() {
    return {
      provider: 'anthropic',
      default_model: 'claude-sonnet-4-20250514',
      is_enabled: true,
      monthly_budget_eur: 50,
      budget_warning_threshold: 80,
      enable_prompt_caching: true,
      enable_batch_processing: false,
      rate_limit_per_user_hour: 20,
      rate_limit_per_user_day: 100,
      allowed_features: ['chat', 'ocr', 'analysis', 'categorization'],
    };
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (settings.id) {
        await base44.entities.AISettings.update(settings.id, settings);
      } else {
        const created = await base44.entities.AISettings.create(settings);
        setSettings(created);
      }

      // Features speichern
      for (const feature of features) {
        if (feature.id) {
          await base44.entities.AIFeatureConfig.update(feature.id, feature);
        } else {
          await base44.entities.AIFeatureConfig.create(feature);
        }
      }

      toast.success('Einstellungen erfolgreich gespeichert');
      setRefreshKey(k => k + 1);
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast.error('Fehler beim Speichern der Einstellungen');
    } finally {
      setSaving(false);
    }
  }

  async function testApiConnection() {
    setTestingApi(true);
    try {
      const response = await base44.functions.invoke('aiCoreService', {
        action: 'chat',
        prompt: 'Test',
        userId: 'admin@test.com',
        featureKey: 'chat',
      });

      if (response.data.success) {
        setApiStatus('active');
        toast.success('API-Verbindung erfolgreich');
        
        // Status in Settings updaten
        if (settings.id) {
          await base44.entities.AISettings.update(settings.id, {
            api_status: 'active',
            last_api_check: new Date().toISOString(),
          });
        }
      } else {
        setApiStatus('error');
        toast.error('API-Verbindung fehlgeschlagen');
      }
    } catch (error) {
      setApiStatus('error');
      toast.error(`API-Fehler: ${error.message}`);
    } finally {
      setTestingApi(false);
    }
  }

  function updateFeature(index, field, value) {
    const updated = [...features];
    updated[index] = { ...updated[index], [field]: value };
    setFeatures(updated);
  }

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  if (user.role !== 'admin') {
    return null;
  }

  const getApiStatusBadge = () => {
    switch (apiStatus) {
      case 'active':
        return <Badge className="bg-green-500"><CheckCircle2 className="w-3 h-3 mr-1" />Verbunden</Badge>;
      case 'error':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Fehler</Badge>;
      default:
        return <Badge variant="secondary"><AlertCircle className="w-3 h-3 mr-1" />Unbekannt</Badge>;
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          🤖 KI-Einstellungen
        </h1>
        <div className="flex gap-2">
          <AIExportButton />
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Speichern
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Budget Overview */}
        <AIBudgetOverview onRefresh={refreshKey} />

        {/* Usage Chart */}
        <AIUsageChart />

        {/* Feature Analytics */}
        <AIFeatureAnalytics />

        {/* Model Benchmark */}
        <AIModelBenchmark />

        {/* OCR Uploader */}
        <OCRUploader />

        {/* Additional Note */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <p className="text-sm text-blue-900">
              💡 <strong>Tipp:</strong> Besuchen Sie die <a href="/AIUsageReports" className="underline">KI-Nutzungsberichte</a> für detaillierte Analysen pro Feature.
            </p>
          </CardContent>
        </Card>

        {/* Allgemeine Einstellungen */}
        <Card>
          <CardHeader>
            <CardTitle>⚙️ Allgemeine Einstellungen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="enabled">KI-Features aktiviert</Label>
              <Switch
                id="enabled"
                checked={settings?.is_enabled}
                onCheckedChange={(checked) => setSettings({ ...settings, is_enabled: checked })}
              />
            </div>

            <div className="space-y-2">
              <Label>Standard-Modell</Label>
              <Select
                value={settings?.default_model}
                onValueChange={(value) => setSettings({ ...settings, default_model: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MODEL_OPTIONS.map(model => (
                    <SelectItem key={model.value} value={model.value}>
                      <div className="flex items-center gap-2">
                        <span>{model.label}</span>
                        {model.recommended && <span className="text-xs">⭐</span>}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                {MODEL_OPTIONS.find(m => m.value === settings?.default_model)?.description}
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="caching">Prompt-Caching</Label>
                <p className="text-sm text-muted-foreground">Bis zu 90% Ersparnis</p>
              </div>
              <Switch
                id="caching"
                checked={settings?.enable_prompt_caching}
                onCheckedChange={(checked) => setSettings({ ...settings, enable_prompt_caching: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="batch">Batch-Verarbeitung</Label>
                <p className="text-sm text-muted-foreground">Für Bulk-Operationen</p>
              </div>
              <Switch
                id="batch"
                checked={settings?.enable_batch_processing}
                onCheckedChange={(checked) => setSettings({ ...settings, enable_batch_processing: checked })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Budget & Limits */}
        <Card>
          <CardHeader>
            <CardTitle>💰 Budget & Limits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="budget">Monatliches Budget (€)</Label>
                <Input
                  id="budget"
                  type="number"
                  min="0"
                  value={settings?.monthly_budget_eur || 50}
                  onChange={(e) => setSettings({ ...settings, monthly_budget_eur: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="threshold">Warnung bei (%)</Label>
                <Input
                  id="threshold"
                  type="number"
                  min="50"
                  max="100"
                  value={settings?.budget_warning_threshold || 80}
                  onChange={(e) => setSettings({ ...settings, budget_warning_threshold: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hourly">Rate-Limit pro Stunde</Label>
                <Input
                  id="hourly"
                  type="number"
                  min="1"
                  value={settings?.rate_limit_per_user_hour || 20}
                  onChange={(e) => setSettings({ ...settings, rate_limit_per_user_hour: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="daily">Rate-Limit pro Tag</Label>
                <Input
                  id="daily"
                  type="number"
                  min="1"
                  value={settings?.rate_limit_per_user_day || 100}
                  onChange={(e) => setSettings({ ...settings, rate_limit_per_user_day: parseInt(e.target.value) })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Feature-Konfiguration */}
        <Card>
          <CardHeader>
            <CardTitle>🎛️ Feature-Konfiguration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-4">Feature</th>
                    <th className="text-center py-2 px-4">Aktiv</th>
                    <th className="text-left py-2 px-4">Modell</th>
                    <th className="text-left py-2 px-4">Max Tokens</th>
                    <th className="text-left py-2 px-4">Min. Abo</th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((feature, index) => (
                    <tr key={feature.id || index} className="border-b">
                      <td className="py-2 px-4">{feature.display_name}</td>
                      <td className="py-2 px-4 text-center">
                        <Switch
                          checked={feature.is_enabled}
                          onCheckedChange={(checked) => updateFeature(index, 'is_enabled', checked)}
                        />
                      </td>
                      <td className="py-2 px-4">
                        <Select
                          value={feature.preferred_model}
                          onValueChange={(value) => updateFeature(index, 'preferred_model', value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {MODEL_OPTIONS.map(model => (
                              <SelectItem key={model.value} value={model.value}>
                                {model.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="py-2 px-4">
                        <Input
                          type="number"
                          className="w-24"
                          value={feature.max_tokens}
                          onChange={(e) => updateFeature(index, 'max_tokens', parseInt(e.target.value))}
                        />
                      </td>
                      <td className="py-2 px-4">
                        <Select
                          value={feature.requires_subscription}
                          onValueChange={(value) => updateFeature(index, 'requires_subscription', value)}
                        >
                          <SelectTrigger className="w-24">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SUBSCRIPTION_TIERS.map(tier => (
                              <SelectItem key={tier} value={tier}>
                                {tier.charAt(0).toUpperCase() + tier.slice(1)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* API-Konfiguration */}
        <Card>
          <CardHeader>
            <CardTitle>🔑 API-Konfiguration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Anthropic API-Key</Label>
                <p className="text-sm text-muted-foreground">sk-ant-••••••••••••••••</p>
              </div>
              {getApiStatusBadge()}
            </div>

            <Button onClick={testApiConnection} disabled={testingApi} variant="outline">
              {testingApi ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              API-Verbindung testen
            </Button>
          </CardContent>
        </Card>

        {/* Test Widget */}
        <AITestWidget />
      </div>
    </div>
  );
}