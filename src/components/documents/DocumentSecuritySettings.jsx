import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import {
  Lock, Eye, Download, Copy, Printer, Camera, Shield, AlertTriangle,
  Loader, CheckCircle, Clock, Settings, Zap
} from 'lucide-react';

const securityLevels = {
  low: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
  medium: { color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
  high: { color: 'bg-orange-100 text-orange-800', icon: AlertTriangle },
  critical: { color: 'bg-red-100 text-red-800', icon: AlertTriangle }
};

export default function DocumentSecuritySettings({ documentId }) {
  const [security, setSecurity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState({
    encryption_status: 'none',
    is_password_protected: false,
    prevent_download: false,
    prevent_copy: false,
    prevent_print: false,
    prevent_screenshot: false,
    watermarking_enabled: false,
    notify_on_access: false,
    audit_access: true
  });

  useEffect(() => {
    loadSecuritySettings();
  }, [documentId]);

  const loadSecuritySettings = async () => {
    try {
      setLoading(true);
      const data = await base44.entities.DocumentSecurity.filter({
        document_id: documentId
      });
      if (data?.[0]) {
        setSecurity(data[0]);
        setSettings(prev => ({ ...prev, ...data[0] }));
      }
    } catch (error) {
      console.error('Failed to load security settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setIsSaving(true);
      if (security?.id) {
        await base44.entities.DocumentSecurity.update(security.id, settings);
      } else {
        await base44.entities.DocumentSecurity.create({
          document_id: documentId,
          ...settings
        });
      }
      await loadSecuritySettings();
    } catch (error) {
      console.error('Failed to save security settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-6">
        <Loader className="h-5 w-5 animate-spin text-purple-600" />
      </div>
    );
  }

  const riskLevel = security?.risk_level || 'low';
  const RiskIcon = securityLevels[riskLevel].icon;

  return (
    <div className="space-y-3">
      {/* Security Score */}
      <Card>
        <CardHeader className="p-4 pb-2">
          <div className="flex justify-between items-center">
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Sicherheits-Score
            </CardTitle>
            <Badge className={securityLevels[riskLevel].color}>
              <RiskIcon className="h-3 w-3 mr-1 inline" />
              {riskLevel}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="space-y-2">
            {/* Score Bar */}
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all ${
                  security?.security_score >= 80
                    ? 'bg-green-600'
                    : security?.security_score >= 60
                    ? 'bg-yellow-600'
                    : 'bg-red-600'
                }`}
                style={{ width: `${security?.security_score || 0}%` }}
              />
            </div>
            <p className="text-xs text-gray-600 text-right">
              {security?.security_score || 0}/100
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Encryption */}
      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Verschlüsselung
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-2">
          <select
            value={settings.encryption_status}
            onChange={(e) => setSettings({ ...settings, encryption_status: e.target.value })}
            className="w-full text-xs border rounded px-2 py-1.5"
          >
            <option value="none">Keine</option>
            <option value="in_transit">Nur bei Übertragung</option>
            <option value="at_rest">In Ruhe</option>
            <option value="end_to_end">End-to-End</option>
          </select>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={settings.is_password_protected}
              onChange={(e) =>
                setSettings({ ...settings, is_password_protected: e.target.checked })
              }
              className="w-3 h-3"
            />
            Mit Passwort schützen
          </label>
        </CardContent>
      </Card>

      {/* Access Restrictions */}
      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Zugriffsbeschränkungen
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-2">
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={settings.prevent_download}
              onChange={(e) =>
                setSettings({ ...settings, prevent_download: e.target.checked })
              }
              className="w-3 h-3"
            />
            <Download className="h-3 w-3" />
            Download verhindern
          </label>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={settings.prevent_copy}
              onChange={(e) =>
                setSettings({ ...settings, prevent_copy: e.target.checked })
              }
              className="w-3 h-3"
            />
            <Copy className="h-3 w-3" />
            Kopieren verhindern
          </label>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={settings.prevent_print}
              onChange={(e) =>
                setSettings({ ...settings, prevent_print: e.target.checked })
              }
              className="w-3 h-3"
            />
            <Printer className="h-3 w-3" />
            Drucken verhindern
          </label>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={settings.prevent_screenshot}
              onChange={(e) =>
                setSettings({ ...settings, prevent_screenshot: e.target.checked })
              }
              className="w-3 h-3"
            />
            <Camera className="h-3 w-3" />
            Screenshot verhindern
          </label>
        </CardContent>
      </Card>

      {/* Advanced Options */}
      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Erweiterte Optionen
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-2">
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={settings.watermarking_enabled}
              onChange={(e) =>
                setSettings({ ...settings, watermarking_enabled: e.target.checked })
              }
              className="w-3 h-3"
            />
            Wasserzeichen
          </label>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={settings.notify_on_access}
              onChange={(e) =>
                setSettings({ ...settings, notify_on_access: e.target.checked })
              }
              className="w-3 h-3"
            />
            <Clock className="h-3 w-3" />
            Bei Zugriff benachrichtigen
          </label>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={settings.audit_access}
              onChange={(e) =>
                setSettings({ ...settings, audit_access: e.target.checked })
              }
              className="w-3 h-3"
            />
            Zugriff protokollieren
          </label>
        </CardContent>
      </Card>

      {/* Recommendations */}
      {security?.security_recommendations?.length > 0 && (
        <Card className="border-orange-300 bg-orange-50">
          <CardContent className="p-3 space-y-1 text-xs">
            <p className="font-semibold text-orange-900">💡 Empfehlungen:</p>
            {security.security_recommendations.map((rec, idx) => (
              <p key={idx} className="text-orange-800">• {rec}</p>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Save Button */}
      <Button
        onClick={handleSaveSettings}
        disabled={isSaving}
        className="w-full text-xs h-8 bg-purple-600 hover:bg-purple-700"
      >
        {isSaving ? <Loader className="h-3 w-3 animate-spin" /> : 'Speichern'}
      </Button>
    </div>
  );
}