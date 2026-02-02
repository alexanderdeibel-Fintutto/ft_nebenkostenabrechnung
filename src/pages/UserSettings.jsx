import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { useUserPreferences } from '../components/settings/useUserPreferences';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft, Globe, Bell, Target, Ruler, Save, RotateCcw,
  CheckCircle, Loader2, Eye, Calculator
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function UserSettings() {
  const navigate = useNavigate();
  const { preferences, loading, saving, savePreferences, resetToDefaults } = useUserPreferences();
  const [localPrefs, setLocalPrefs] = useState(preferences);
  const [saveSuccess, setSaveSuccess] = useState(false);

  React.useEffect(() => {
    setLocalPrefs(preferences);
  }, [preferences]);

  const handleSave = async () => {
    const result = await savePreferences(localPrefs);
    if (result.success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } else {
      alert('Fehler beim Speichern: ' + result.error);
    }
  };

  const handleReset = async () => {
    if (confirm('Möchtest du wirklich alle Einstellungen zurücksetzen?')) {
      await resetToDefaults();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Calculator className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">FinTuttO Einstellungen</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(createPageUrl('Home'))}
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Zurück
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Title */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Einstellungen</h1>
            <p className="text-gray-600">Passe deine Präferenzen und Einstellungen an</p>
          </div>

          {/* Save Success Message */}
          {saveSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-2 text-green-800"
            >
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Einstellungen erfolgreich gespeichert!</span>
            </motion.div>
          )}

          {/* Settings Tabs */}
          <Tabs defaultValue="regional" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5 bg-white border">
              <TabsTrigger value="regional">
                <Globe className="w-4 h-4 mr-2" />
                Regional
              </TabsTrigger>
              <TabsTrigger value="units">
                <Ruler className="w-4 h-4 mr-2" />
                Einheiten
              </TabsTrigger>
              <TabsTrigger value="notifications">
                <Bell className="w-4 h-4 mr-2" />
                Benachrichtigungen
              </TabsTrigger>
              <TabsTrigger value="goals">
                <Target className="w-4 h-4 mr-2" />
                Finanzziele
              </TabsTrigger>
              <TabsTrigger value="display">
                <Eye className="w-4 h-4 mr-2" />
                Anzeige
              </TabsTrigger>
            </TabsList>

            {/* Regional Settings */}
            <TabsContent value="regional">
              <Card>
                <CardHeader>
                  <CardTitle>Regionale Einstellungen</CardTitle>
                  <CardDescription>
                    Währung, Sprache und regionale Präferenzen
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Währung</Label>
                    <Select
                      value={localPrefs.currency}
                      onValueChange={(value) => setLocalPrefs({ ...localPrefs, currency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                        <SelectItem value="CHF">CHF (Fr.)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Region</Label>
                    <Input
                      value={localPrefs.region}
                      onChange={(e) => setLocalPrefs({ ...localPrefs, region: e.target.value })}
                      placeholder="z.B. Deutschland, Bayern"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Sprache</Label>
                    <Select
                      value={localPrefs.language}
                      onValueChange={(value) => setLocalPrefs({ ...localPrefs, language: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="de">Deutsch</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Unit Settings */}
            <TabsContent value="units">
              <Card>
                <CardHeader>
                  <CardTitle>Maßeinheiten</CardTitle>
                  <CardDescription>
                    Bevorzugte Einheiten für Berechnungen
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Flächeneinheit</Label>
                    <Select
                      value={localPrefs.units?.area}
                      onValueChange={(value) =>
                        setLocalPrefs({
                          ...localPrefs,
                          units: { ...localPrefs.units, area: value }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sqm">Quadratmeter (m²)</SelectItem>
                        <SelectItem value="sqft">Square Feet (ft²)</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-500">
                      {localPrefs.units?.area === 'sqm' ? '1 m² = 10.764 ft²' : '1 ft² = 0.0929 m²'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Temperatur</Label>
                    <Select
                      value={localPrefs.units?.temperature}
                      onValueChange={(value) =>
                        setLocalPrefs({
                          ...localPrefs,
                          units: { ...localPrefs.units, temperature: value }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="celsius">Celsius (°C)</SelectItem>
                        <SelectItem value="fahrenheit">Fahrenheit (°F)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notification Settings */}
            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle>Benachrichtigungen</CardTitle>
                  <CardDescription>
                    Verwalte deine Benachrichtigungseinstellungen
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Email-Updates</Label>
                      <p className="text-sm text-gray-500">
                        Erhalte Updates zu deinen Berechnungen
                      </p>
                    </div>
                    <Switch
                      checked={localPrefs.notifications?.email_updates}
                      onCheckedChange={(checked) =>
                        setLocalPrefs({
                          ...localPrefs,
                          notifications: { ...localPrefs.notifications, email_updates: checked }
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Markt-Alerts</Label>
                      <p className="text-sm text-gray-500">
                        Benachrichtigungen bei wichtigen Marktveränderungen
                      </p>
                    </div>
                    <Switch
                      checked={localPrefs.notifications?.market_alerts}
                      onCheckedChange={(checked) =>
                        setLocalPrefs({
                          ...localPrefs,
                          notifications: { ...localPrefs.notifications, market_alerts: checked }
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Erinnerungen</Label>
                      <p className="text-sm text-gray-500">
                        Erinnerungen für unvollständige Berechnungen
                      </p>
                    </div>
                    <Switch
                      checked={localPrefs.notifications?.calculation_reminders}
                      onCheckedChange={(checked) =>
                        setLocalPrefs({
                          ...localPrefs,
                          notifications: {
                            ...localPrefs.notifications,
                            calculation_reminders: checked
                          }
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Newsletter</Label>
                      <p className="text-sm text-gray-500">
                        Monatliche Tipps und Updates
                      </p>
                    </div>
                    <Switch
                      checked={localPrefs.notifications?.newsletter}
                      onCheckedChange={(checked) =>
                        setLocalPrefs({
                          ...localPrefs,
                          notifications: { ...localPrefs.notifications, newsletter: checked }
                        })
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Financial Goals */}
            <TabsContent value="goals">
              <Card>
                <CardHeader>
                  <CardTitle>Finanzziele für KI-Analyse</CardTitle>
                  <CardDescription>
                    Definiere deine Investment-Ziele für personalisierte Empfehlungen
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Ziel-Rendite (%)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={localPrefs.financial_goals?.target_yield || ''}
                      onChange={(e) =>
                        setLocalPrefs({
                          ...localPrefs,
                          financial_goals: {
                            ...localPrefs.financial_goals,
                            target_yield: parseFloat(e.target.value)
                          }
                        })
                      }
                      placeholder="z.B. 4.0"
                    />
                    <p className="text-sm text-gray-500">
                      Die KI wird Immobilien bewerten basierend auf diesem Ziel
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Max. negativer Cashflow (€/Monat)</Label>
                    <Input
                      type="number"
                      value={localPrefs.financial_goals?.max_cashflow_deficit || ''}
                      onChange={(e) =>
                        setLocalPrefs({
                          ...localPrefs,
                          financial_goals: {
                            ...localPrefs.financial_goals,
                            max_cashflow_deficit: parseFloat(e.target.value)
                          }
                        })
                      }
                      placeholder="z.B. -500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Min. Eigenkapitalrendite (%)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={localPrefs.financial_goals?.min_equity_return || ''}
                      onChange={(e) =>
                        setLocalPrefs({
                          ...localPrefs,
                          financial_goals: {
                            ...localPrefs.financial_goals,
                            min_equity_return: parseFloat(e.target.value)
                          }
                        })
                      }
                      placeholder="z.B. 10.0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Investment-Horizont (Jahre)</Label>
                    <Input
                      type="number"
                      value={localPrefs.financial_goals?.investment_horizon || ''}
                      onChange={(e) =>
                        setLocalPrefs({
                          ...localPrefs,
                          financial_goals: {
                            ...localPrefs.financial_goals,
                            investment_horizon: parseInt(e.target.value)
                          }
                        })
                      }
                      placeholder="z.B. 10"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Risikotoleranz</Label>
                    <Select
                      value={localPrefs.financial_goals?.risk_tolerance}
                      onValueChange={(value) =>
                        setLocalPrefs({
                          ...localPrefs,
                          financial_goals: { ...localPrefs.financial_goals, risk_tolerance: value }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="conservative">
                          Konservativ - Sicherheit vor Rendite
                        </SelectItem>
                        <SelectItem value="moderate">Moderat - Ausgewogen</SelectItem>
                        <SelectItem value="aggressive">
                          Aggressiv - Rendite vor Sicherheit
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Display Preferences */}
            <TabsContent value="display">
              <Card>
                <CardHeader>
                  <CardTitle>Anzeige-Einstellungen</CardTitle>
                  <CardDescription>Passe die Darstellung an deine Bedürfnisse an</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Erweiterte Kennzahlen</Label>
                      <p className="text-sm text-gray-500">
                        Zeige zusätzliche Investment-Metriken
                      </p>
                    </div>
                    <Switch
                      checked={localPrefs.display_preferences?.show_advanced_metrics}
                      onCheckedChange={(checked) =>
                        setLocalPrefs({
                          ...localPrefs,
                          display_preferences: {
                            ...localPrefs.display_preferences,
                            show_advanced_metrics: checked
                          }
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Kompakte Ansicht</Label>
                      <p className="text-sm text-gray-500">Platzsparendere Darstellung</p>
                    </div>
                    <Switch
                      checked={localPrefs.display_preferences?.compact_view}
                      onCheckedChange={(checked) =>
                        setLocalPrefs({
                          ...localPrefs,
                          display_preferences: {
                            ...localPrefs.display_preferences,
                            compact_view: checked
                          }
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Diagramm-Typ</Label>
                    <Select
                      value={localPrefs.display_preferences?.chart_type}
                      onValueChange={(value) =>
                        setLocalPrefs({
                          ...localPrefs,
                          display_preferences: {
                            ...localPrefs.display_preferences,
                            chart_type: value
                          }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bar">Balkendiagramm</SelectItem>
                        <SelectItem value="line">Liniendiagramm</SelectItem>
                        <SelectItem value="area">Flächendiagramm</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-6 border-t">
            <Button variant="outline" onClick={handleReset} disabled={saving}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Zurücksetzen
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-indigo-600 hover:bg-indigo-700">
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Speichern...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Einstellungen speichern
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}