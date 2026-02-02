import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { base44 } from '@/api/base44Client';
import { MapPin, TrendingUp, Users, RefreshCw, AlertCircle, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { usePremiumAccess } from '../tools/usePremiumAccess';

export default function PropertyDataWidget({ initialAddress = '', initialRegion = 'Bayern' }) {
  const [address, setAddress] = useState(initialAddress);
  const [region, setRegion] = useState(initialRegion);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const { hasAccess, checkAccess } = usePremiumAccess();

  const handleFetchData = async () => {
    if (!address.trim()) {
      setError('Bitte gib eine Adresse ein');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await base44.functions.invoke('fetchPropertyMarketData', {
        address: address.trim(),
        region,
      });

      if (response.data) {
        setData(response.data);
      }
    } catch (err) {
      setError('Fehler beim Abrufen der Marktdaten');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const regions = [
    'Bayern',
    'Berlin',
    'Brandenburg',
    'Bremen',
    'Hamburg',
    'Hessen',
    'Mecklenburg-Vorpommern',
    'Niedersachsen',
    'Nordrhein-Westfalen',
    'Rheinland-Pfalz',
    'Saarland',
    'Sachsen',
    'Sachsen-Anhalt',
    'Schleswig-Holstein',
    'Thüringen',
  ];

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-indigo-600" />
          Immobiliendaten & Markttrends
        </CardTitle>
        <CardDescription>Automatisch abrufen und in Analysen nutzen</CardDescription>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        {/* Input Section */}
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Adresse</label>
            <Input
              placeholder="z.B. Charlottenburger Straße 1, Berlin"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleFetchData()}
              disabled={loading}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Bundesland</label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <Button
            onClick={handleFetchData}
            disabled={loading || !address.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-700"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Wird geladen...' : 'Marktdaten abrufen'}
          </Button>
        </div>

        {/* Error State */}
        {error && (
          <motion.div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </motion.div>
        )}

        {/* Data Display */}
        {data && (
          <motion.div className="space-y-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {/* Data Loaded Confirmation */}
            {data.locationDetails && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-green-900">Immobiliendaten erfolgreich geladen</p>
                    <p className="text-xs text-green-700 mt-1">{data.locationDetails.address}</p>
                    <p className="text-xs text-gray-600 mt-2">
                      Die Marktdaten stehen für deine Analysen zur Verfügung und werden automatisch in deinen Berechnungen berücksichtigt.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <p className="text-xs text-gray-500 text-center">
              Zuletzt aktualisiert: {new Date(data.timestamp).toLocaleString('de-DE')}
            </p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}