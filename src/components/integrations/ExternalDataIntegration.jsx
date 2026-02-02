import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, Zap, BarChart3, Home, Plug } from 'lucide-react';
import { toast } from 'sonner';

const INTEGRATION_TYPES = {
  energy: {
    icon: Zap,
    label: 'Energieversorger',
    description: 'Verbrauchsdaten automatisch abrufen',
    providers: ['vattenfall', 'eon', 'stadtwerke'],
    color: 'bg-yellow-50 border-yellow-200'
  },
  accounting: {
    icon: BarChart3,
    label: 'Buchhaltung',
    description: 'Rechnungen und Transaktionen synchronisieren',
    providers: ['datev', 'lexoffice', 'fastbill'],
    color: 'bg-blue-50 border-blue-200'
  },
  smarthome: {
    icon: Home,
    label: 'Smart Home',
    description: 'Zähler und Sensoren verbinden',
    providers: ['eve', 'zigbee2mqtt', 'homeassistant', 'ioBroker'],
    color: 'bg-purple-50 border-purple-200'
  }
};

export default function ExternalDataIntegration() {
  const [centralData, setCentralData] = useState(null);
  const [connectedSources, setConnectedSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSetup, setShowSetup] = useState(null);
  const [credentials, setCredentials] = useState({});

  useEffect(() => {
    loadCentralData();
  }, []);

  const loadCentralData = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('loadUserCentralData', {});
      
      if (response.data?.success) {
        setCentralData(response.data.data);
      } else {
        toast.error('Daten konnten nicht geladen werden');
      }
    } catch (error) {
      toast.error('Fehler beim Laden der Daten');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnectEnergyProvider = async (provider) => {
    try {
      const response = await base44.functions.invoke('integrateEnergyProvider', {
        provider,
        credentials: credentials[provider] || {},
        propertyId: null
      });

      if (response.data?.success) {
        toast.success(`${provider} verbunden!`);
        setConnectedSources([...connectedSources, { type: 'energy', provider }]);
        setShowSetup(null);
        setCredentials({});
      } else {
        toast.error(response.data?.error || 'Verbindung fehlgeschlagen');
      }
    } catch (error) {
      toast.error('Fehler bei der Verbindung');
    }
  };

  const handleConnectAccounting = async (provider) => {
    try {
      const response = await base44.functions.invoke('integrateAccountingSoftware', {
        provider,
        credentials: credentials[provider] || {}
      });

      if (response.data?.success) {
        toast.success(`${provider} verbunden!`);
        setConnectedSources([...connectedSources, { type: 'accounting', provider }]);
        setShowSetup(null);
        setCredentials({});
      } else {
        toast.error(response.data?.error || 'Verbindung fehlgeschlagen');
      }
    } catch (error) {
      toast.error('Fehler bei der Verbindung');
    }
  };

  const handleConnectSmartHome = async (provider) => {
    try {
      const response = await base44.functions.invoke('integrateSmartHome', {
        provider,
        credentials: credentials[provider] || {},
        propertyId: null
      });

      if (response.data?.success) {
        toast.success(`${provider} verbunden!`);
        setConnectedSources([...connectedSources, { type: 'smarthome', provider }]);
        setShowSetup(null);
        setCredentials({});
      } else {
        toast.error(response.data?.error || 'Verbindung fehlgeschlagen');
      }
    } catch (error) {
      toast.error('Fehler bei der Verbindung');
    }
  };

  if (loading) {
    return <div className="p-4 text-center">Daten werden geladen...</div>;
  }

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 to-purple-50 min-h-screen">
      <div>
        <h1 className="text-3xl font-bold mb-2">Externe Datenquellen</h1>
        <p className="text-gray-600">Integrieren Sie externe Dienste zur automatischen Datenerfassung</p>
      </div>

      {/* Zentraldaten Übersicht */}
      {centralData && (
        <Card className="border-purple-200 bg-white">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
            <CardTitle className="flex items-center gap-2">
              <Plug className="w-5 h-5 text-purple-600" />
              Ihre zentralen Daten im FinTuttO-Ökosystem
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-2xl font-bold text-blue-600">{centralData.properties.length}</div>
                <div className="text-sm text-gray-600">Objekte</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="text-2xl font-bold text-green-600">{centralData.units.length}</div>
                <div className="text-sm text-gray-600">Einheiten</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                <div className="text-2xl font-bold text-orange-600">{centralData.tenants.length}</div>
                <div className="text-sm text-gray-600">Mieter</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="text-2xl font-bold text-purple-600">{centralData.leaseContracts.length}</div>
                <div className="text-sm text-gray-600">Verträge</div>
              </div>
              <div className="text-center p-4 bg-pink-50 rounded-lg border border-pink-200">
                <div className="text-2xl font-bold text-pink-600">{centralData.costTypes.length}</div>
                <div className="text-sm text-gray-600">Kostentypen</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Integrations Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {Object.entries(INTEGRATION_TYPES).map(([key, config]) => {
          const Icon = config.icon;
          const isConnected = connectedSources.some(s => s.type === key);

          return (
            <Card key={key} className={`border-2 ${config.color}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Icon className="w-5 h-5" />
                  {config.label}
                </CardTitle>
                <p className="text-sm text-gray-600 mt-2">{config.description}</p>
              </CardHeader>
              <CardContent>
                {isConnected ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-green-700 text-sm">
                    ✓ Verbunden
                  </div>
                ) : (
                  <Button
                    onClick={() => setShowSetup(key)}
                    className="w-full"
                    variant="outline"
                  >
                    Verbinden
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Setup Dialog */}
      {showSetup && (
        <Card className="border-2 border-blue-300 bg-blue-50">
          <CardHeader>
            <CardTitle>{INTEGRATION_TYPES[showSetup].label} Konfigurieren</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Anbieter</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Wählen Sie einen Anbieter" />
                </SelectTrigger>
                <SelectContent>
                  {INTEGRATION_TYPES[showSetup].providers.map(provider => (
                    <SelectItem key={provider} value={provider}>
                      {provider.charAt(0).toUpperCase() + provider.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Credentials Input */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex gap-2 text-sm text-yellow-800">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>Die Anmeldedaten werden verschlüsselt gespeichert</span>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setShowSetup(null);
                  setCredentials({});
                }}
                variant="outline"
                className="flex-1"
              >
                Abbrechen
              </Button>
              <Button className="flex-1" onClick={() => {
                if (showSetup === 'energy') {
                  handleConnectEnergyProvider('vattenfall');
                } else if (showSetup === 'accounting') {
                  handleConnectAccounting('datev');
                } else if (showSetup === 'smarthome') {
                  handleConnectSmartHome('eve');
                }
              }}>
                Verbinden
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Verbundene Quellen */}
      {connectedSources.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Verbundene Datenquellen</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {connectedSources.map((source, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                  <span className="text-sm font-medium">{source.provider}</span>
                  <Button variant="ghost" size="sm">Verwalten</Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}