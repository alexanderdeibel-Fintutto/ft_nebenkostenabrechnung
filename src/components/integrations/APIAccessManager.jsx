import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Code2, Copy, Eye, EyeOff, Plus, Trash2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import PricingCheckout from '@/components/nk-wizard/PricingCheckout';

export default function APIAccessManager() {
  const [apiKeys, setApiKeys] = useState([]);
  const [showKey, setShowKey] = useState({});
  const [newKeyName, setNewKeyName] = useState('');

  const generateApiKey = () => {
    if (!newKeyName.trim()) {
      toast.error('Bitte Name für API Key eingeben');
      return;
    }

    const key = `nk_${Math.random().toString(36).substr(2, 32)}`;
    setApiKeys([...apiKeys, {
      id: Date.now(),
      name: newKeyName,
      key,
      created: new Date().toLocaleDateString('de-DE'),
      lastUsed: null
    }]);
    setNewKeyName('');
    toast.success('API Key generiert!');
  };

  const deleteKey = (id) => {
    setApiKeys(apiKeys.filter(k => k.id !== id));
    toast.success('API Key gelöscht');
  };

  const copyKey = (key) => {
    navigator.clipboard.writeText(key);
    toast.success('In Zwischenablage kopiert!');
  };

  const toggleShow = (id) => {
    setShowKey(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <PricingCheckout feature="api_access">
      <div className="space-y-6">
        <div>
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Code2 className="w-5 h-5 text-purple-600" />
            REST API Access
          </h3>
          <p className="text-sm text-gray-600 mt-1">Externe Systeme können auf Ihre Abrechnungsdaten zugreifen</p>
        </div>

        {/* Documentation */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <h4 className="font-semibold mb-2">📚 API Dokumentation</h4>
            <code className="text-xs bg-white p-2 rounded block mb-2 font-mono overflow-x-auto">
              GET /api/v1/statements
              <br />
              Authorization: Bearer YOUR_API_KEY
            </code>
            <Button variant="outline" size="sm">
              Vollständige Docs
            </Button>
          </CardContent>
        </Card>

        {/* Generate New Key */}
        <Card>
          <CardContent className="p-6">
            <h4 className="font-semibold mb-4">Neuer API Key</h4>
            <div className="flex gap-2">
              <Input
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="z.B. MyApp Integration"
              />
              <Button onClick={generateApiKey}>
                <Plus className="w-4 h-4 mr-2" />
                Generieren
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Active Keys */}
        <Card>
          <CardContent className="p-6">
            <h4 className="font-semibold mb-4">Aktive API Keys</h4>
            {apiKeys.length === 0 ? (
              <p className="text-gray-600 text-sm">Keine API Keys generiert</p>
            ) : (
              <div className="space-y-3">
                {apiKeys.map(key => (
                  <div key={key.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-medium">{key.name}</div>
                        <div className="text-xs text-gray-600">
                          Erstellt: {key.created}
                          {key.lastUsed && ` • Zuletzt: ${key.lastUsed}`}
                        </div>
                      </div>
                      <Badge variant="outline">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Aktiv
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 mb-2">
                      <code className="flex-1 text-xs bg-white p-2 rounded font-mono">
                        {showKey[key.id] ? key.key : '••••••••••••••••'}
                      </code>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => toggleShow(key.id)}
                        className="h-8 w-8"
                      >
                        {showKey[key.id] ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => copyKey(key.key)}
                        className="h-8 w-8"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteKey(key.id)}
                        className="h-8 w-8 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Endpoints */}
        <Card>
          <CardContent className="p-6">
            <h4 className="font-semibold mb-4">Verfügbare Endpoints</h4>
            <div className="space-y-2 text-sm">
              <div className="p-3 bg-gray-50 rounded">
                <Badge className="mb-1">GET</Badge>
                <code>/api/v1/statements</code>
                <p className="text-xs text-gray-600 mt-1">Alle Abrechnungen auflisten</p>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <Badge variant="secondary" className="mb-1">GET</Badge>
                <code>/api/v1/statements/:id</code>
                <p className="text-xs text-gray-600 mt-1">Einzelne Abrechnung abrufen</p>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <Badge variant="secondary" className="mb-1">GET</Badge>
                <code>/api/v1/statements/:id/results</code>
                <p className="text-xs text-gray-600 mt-1">Mieter-Ergebnisse abrufen</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Alert>
          <AlertDescription className="text-sm">
            <strong>🔒 Sicherheit:</strong> Behandel deine API Keys wie Passwörter. Regeneriere sie regelmäßig.
          </AlertDescription>
        </Alert>
      </div>
    </PricingCheckout>
  );
}