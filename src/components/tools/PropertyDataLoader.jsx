import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Loader2, TrendingUp, MapPin, Info } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function PropertyDataLoader({ addressData, onDataLoaded }) {
  const [loading, setLoading] = useState(false);
  const [propertyData, setPropertyData] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const handleLoadData = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('getPropertyData', {
        address: addressData.formatted_address,
        city: addressData.city,
        postal_code: addressData.postal_code,
        state: addressData.state
      });

      if (response.data.success) {
        setPropertyData(response.data.data);
        setShowDetails(true);
        // Automatically notify parent that data is loaded (without showing values)
        if (onDataLoaded) {
          onDataLoaded({
            address: addressData.formatted_address,
            dataLoaded: true
          });
        }
      } else {
        alert('Keine Marktdaten verfügbar');
      }
    } catch (error) {
      console.error('Property data error:', error);
      alert('Fehler beim Laden der Immobiliendaten');
    } finally {
      setLoading(false);
    }
  };

  if (!addressData) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border border-purple-200 p-4"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Sparkles className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Marktdaten laden</h3>
            <p className="text-sm text-gray-600">
              Automatisch Preise und Mieten für diese Adresse ermitteln
            </p>
            <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
              <MapPin className="w-3 h-3" />
              {addressData.formatted_address}
            </div>
          </div>
        </div>
      </div>

      {!propertyData && (
        <Button
          onClick={handleLoadData}
          disabled={loading}
          className="w-full bg-purple-600 hover:bg-purple-700"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Lade Marktdaten...
            </>
          ) : (
            <>
              <TrendingUp className="w-4 h-4 mr-2" />
              Marktdaten abrufen
            </>
          )}
        </Button>
      )}

      {propertyData && showDetails && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="space-y-4"
        >
          {/* Success Message - Data Loaded */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Sparkles className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-green-900 mb-1">Marktdaten erfolgreich geladen</h4>
                <p className="text-sm text-green-700">
                  Die Daten für {addressData.formatted_address} stehen für deine Kalkulation zur Verfügung und werden automatisch in der Berechnung berücksichtigt.
                </p>
              </div>
            </div>
          </div>

          <Button
            onClick={() => setShowDetails(false)}
            variant="outline"
            className="w-full"
          >
            Schließen
          </Button>
        </motion.div>
      )}

      {propertyData && !showDetails && (
        <div className="flex items-center gap-2 text-sm text-green-700">
          <Sparkles className="w-4 h-4" />
          <span>Marktdaten geladen</span>
        </div>
      )}
    </motion.div>
  );
}