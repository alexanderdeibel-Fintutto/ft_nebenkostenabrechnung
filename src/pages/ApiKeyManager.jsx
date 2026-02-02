import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Key, Plus, Copy, Trash2, Eye, EyeOff, CheckCircle, XCircle, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuth from '../components/useAuth';
import RoleGuard from '../components/RoleGuard';
import ApiOptimizationInsights from '../components/api/ApiOptimizationInsights';

const PERMISSIONS = [
  { id: 'read_scenarios', label: 'Szenarien lesen', description: 'GET /api/scenarios' },
  { id: 'write_scenarios', label: 'Szenarien schreiben', description: 'POST/PUT /api/scenarios' },
  { id: 'delete_scenarios', label: 'Szenarien löschen', description: 'DELETE /api/scenarios' },
  { id: 'read_templates', label: 'Vorlagen lesen', description: 'GET /api/templates' },
  { id: 'write_templates', label: 'Vorlagen schreiben', description: 'POST /api/templates' }
];

export default function ApiKeyManager() {
  const { user } = useAuth();
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [expiryDays, setExpiryDays] = useState(365);
  const [generatedKey, setGeneratedKey] = useState(null);
  const [visibleKeys, setVisibleKeys] = useState({});
  const [showOptimization, setShowOptimization] = useState(false);

  useEffect(() => {
    loadApiKeys();
  }, []);

  const loadApiKeys = async () => {
    try {
      const keys = await base44.entities.ApiKey.filter({ user_email: user.email }, '-created_date');
      setApiKeys(keys);
    } catch (error) {
      console.error('Error loading API keys:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateApiKey = () => {
    return 'fto_' + Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  };

  const handleCreate = async () => {
    if (!newKeyName.trim() || selectedPermissions.length === 0) {
      alert('Bitte Name und mindestens eine Berechtigung auswählen');
      return;
    }

    try {
      const key = generateApiKey();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + expiryDays);

      await base44.entities.ApiKey.create({
        name: newKeyName.trim(),
        key,
        user_email: user.email,
        permissions: selectedPermissions,
        expires_at: expiresAt.toISOString(),
        is_active: true,
        usage_count: 0
      });

      setGeneratedKey(key);
      setNewKeyName('');
      setSelectedPermissions([]);
      loadApiKeys();
    } catch (error) {
      console.error('Error creating API key:', error);
      alert('Fehler beim Erstellen des API-Keys');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('API-Key wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.')) {
      return;
    }

    try {
      await base44.entities.ApiKey.delete(id);
      loadApiKeys();
    } catch (error) {
      console.error('Error deleting API key:', error);
    }
  };

  const togglePermission = (permId) => {
    setSelectedPermissions(prev =>
      prev.includes(permId) ? prev.filter(p => p !== permId) : [...prev, permId]
    );
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('✅ In Zwischenablage kopiert!');
  };

  const isExpired = (expiresAt) => {
    return new Date(expiresAt) < new Date();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">API-Schlüssel</h1>
            <p className="text-gray-600 mt-1">Verwalte deine API-Zugänge für externe Integrationen</p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={() => setShowOptimization(!showOptimization)} 
              variant="outline"
              className="border-purple-300 text-purple-600 hover:bg-purple-50"
            >
              <Brain className="w-4 h-4 mr-2" />
              KI-Optimierung
            </Button>
            <RoleGuard permission="can_create_scenarios">
              <Button onClick={() => setShowCreateModal(true)} className="bg-indigo-600 hover:bg-indigo-700">
                <Plus className="w-4 h-4 mr-2" />
                Neuer API-Key
              </Button>
            </RoleGuard>
          </div>
        </div>

        {/* KI Optimization Insights */}
        {showOptimization && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <ApiOptimizationInsights />
          </motion.div>
        )}

        {/* API Keys List */}
        <div className="space-y-4">
          {loading ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <p className="text-gray-500">Lade API-Keys...</p>
            </div>
          ) : apiKeys.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <Key className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Noch keine API-Keys erstellt</p>
            </div>
          ) : (
            apiKeys.map(apiKey => (
              <motion.div
                key={apiKey.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{apiKey.name}</h3>
                      {apiKey.is_active && !isExpired(apiKey.expires_at) ? (
                        <Badge className="bg-green-100 text-green-700">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Aktiv
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-red-600">
                          <XCircle className="w-3 h-3 mr-1" />
                          {isExpired(apiKey.expires_at) ? 'Abgelaufen' : 'Inaktiv'}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 font-mono text-sm bg-gray-50 rounded px-3 py-2">
                      <span className="flex-1">
                        {visibleKeys[apiKey.id] ? apiKey.key : '•'.repeat(40)}
                      </span>
                      <button
                        onClick={() => setVisibleKeys(prev => ({ ...prev, [apiKey.id]: !prev[apiKey.id] }))}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        {visibleKeys[apiKey.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => copyToClipboard(apiKey.key)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleDelete(apiKey.id)}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                  <div>
                    <span className="text-gray-500">Verwendungen:</span>
                    <span className="ml-2 font-medium">{apiKey.usage_count || 0}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Läuft ab:</span>
                    <span className="ml-2 font-medium">
                      {new Date(apiKey.expires_at).toLocaleDateString('de-DE')}
                    </span>
                  </div>
                  {apiKey.last_used && (
                    <div className="col-span-2">
                      <span className="text-gray-500">Zuletzt verwendet:</span>
                      <span className="ml-2 font-medium">
                        {new Date(apiKey.last_used).toLocaleString('de-DE')}
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <span className="text-sm text-gray-500 mb-2 block">Berechtigungen:</span>
                  <div className="flex flex-wrap gap-2">
                    {apiKey.permissions.map(perm => (
                      <Badge key={perm} variant="outline">
                        {PERMISSIONS.find(p => p.id === perm)?.label || perm}
                      </Badge>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Create Modal */}
        <AnimatePresence>
          {showCreateModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
              onClick={() => !generatedKey && setShowCreateModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="bg-white rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                {generatedKey ? (
                  <>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      ✅ API-Key erstellt
                    </h3>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                      <p className="text-sm text-yellow-800 mb-2">
                        ⚠️ Wichtig: Speichere diesen Key jetzt. Er wird nicht mehr angezeigt!
                      </p>
                      <div className="font-mono text-sm bg-white rounded px-3 py-2 break-all">
                        {generatedKey}
                      </div>
                      <Button
                        onClick={() => copyToClipboard(generatedKey)}
                        variant="outline"
                        size="sm"
                        className="mt-2 w-full"
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        In Zwischenablage kopieren
                      </Button>
                    </div>
                    <Button
                      onClick={() => {
                        setGeneratedKey(null);
                        setShowCreateModal(false);
                      }}
                      className="w-full"
                    >
                      Fertig
                    </Button>
                  </>
                ) : (
                  <>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Neuer API-Key</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Name
                        </label>
                        <input
                          type="text"
                          value={newKeyName}
                          onChange={(e) => setNewKeyName(e.target.value)}
                          placeholder="z.B. Produktions-API"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Berechtigungen
                        </label>
                        <div className="space-y-2">
                          {PERMISSIONS.map(perm => (
                            <label key={perm.id} className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                              <input
                                type="checkbox"
                                checked={selectedPermissions.includes(perm.id)}
                                onChange={() => togglePermission(perm.id)}
                                className="mt-1"
                              />
                              <div className="flex-1">
                                <div className="font-medium text-gray-900">{perm.label}</div>
                                <div className="text-xs text-gray-500">{perm.description}</div>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Gültigkeit
                        </label>
                        <select
                          value={expiryDays}
                          onChange={(e) => setExpiryDays(parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value={30}>30 Tage</option>
                          <option value={90}>90 Tage</option>
                          <option value={365}>1 Jahr</option>
                          <option value={730}>2 Jahre</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-6">
                      <Button
                        onClick={() => setShowCreateModal(false)}
                        variant="outline"
                        className="flex-1"
                      >
                        Abbrechen
                      </Button>
                      <Button
                        onClick={handleCreate}
                        disabled={!newKeyName.trim() || selectedPermissions.length === 0}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                      >
                        Erstellen
                      </Button>
                    </div>
                  </>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}