import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Copy, Eye, EyeOff, Trash2, Plus, Loader } from 'lucide-react';

export default function ApiKeyManager() {
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: []
  });

  useEffect(() => {
    loadApiKeys();
  }, []);

  const loadApiKeys = async () => {
    try {
      setLoading(true);
      const keys = await base44.entities.ApiKey.filter(
        { created_by: base44.auth.me().email },
        '-created_date'
      );
      setApiKeys(keys || []);
    } catch (error) {
      console.error('Failed to load API keys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateKey = async () => {
    if (!formData.name.trim()) {
      alert('Name erforderlich');
      return;
    }

    try {
      const response = await base44.functions.invoke('createApiKey', {
        name: formData.name,
        description: formData.description,
        permissions: formData.permissions
      });

      alert(`API Key erstellt!\n\n${response.data.apiKey.key}\n\n${response.data.warning}`);
      setFormData({ name: '', description: '', permissions: [] });
      setShowForm(false);
      loadApiKeys();
    } catch (error) {
      console.error('Failed to create API key:', error);
      alert('Fehler beim Erstellen des API Keys');
    }
  };

  const handleDeleteKey = async (keyId) => {
    if (!confirm('Sicher, dass Sie diesen API Key löschen möchten?')) return;

    try {
      await base44.entities.ApiKey.delete(keyId);
      loadApiKeys();
    } catch (error) {
      console.error('Failed to delete API key:', error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold">API Keys</h2>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Neuer Key
        </Button>
      </div>

      {showForm && (
        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="p-4 space-y-3">
            <Input
              placeholder="API Key Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="text-sm"
            />
            <Input
              placeholder="Beschreibung (optional)"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="text-sm"
            />
            <div className="space-y-2">
              <label className="text-xs font-semibold">Berechtigungen</label>
              {['documents:read', 'documents:write', 'documents:delete', 'analytics:read'].map(perm => (
                <label key={perm} className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.permissions.includes(perm)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({ ...formData, permissions: [...formData.permissions, perm] });
                      } else {
                        setFormData({
                          ...formData,
                          permissions: formData.permissions.filter(p => p !== perm)
                        });
                      }
                    }}
                    className="rounded"
                  />
                  {perm}
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <Button onClick={handleCreateKey} className="flex-1">
                Erstellen
              </Button>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
                className="flex-1"
              >
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center p-8">
          <Loader className="h-5 w-5 animate-spin" />
        </div>
      ) : apiKeys.length === 0 ? (
        <Card>
          <CardContent className="p-4 text-center text-xs text-gray-600">
            Keine API Keys vorhanden
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {apiKeys.map((key) => (
            <Card key={key.id}>
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-900">{key.name}</p>
                    <p className="text-xs text-gray-600 font-mono mt-1">{key.key_prefix}</p>
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {key.permissions.map(perm => (
                        <Badge key={perm} className="text-xs bg-purple-100 text-purple-800">
                          {perm}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Expires: {new Date(key.expires_at).toLocaleDateString('de-DE')}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleDeleteKey(key.id)}
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}