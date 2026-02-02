import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { TrendingUp, TrendingDown, Home, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';

export default function MarketAnalysisCard({ postalCode, city, bundesland }) {
  const [marketData, setMarketData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!postalCode && !city && !bundesland) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await base44.functions.invoke('fetchMarketAnalysisData', {
          postalCode,
          city,
          bundesland
        });

        if (response.data?.data) {
          setMarketData(response.data);
        }
      } catch (err) {
        console.error('Market analysis error:', err);
        setError('Marktdaten konnten nicht geladen werden');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [postalCode, city, bundesland]);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 bg-gradient-to-br from-purple-50 to-orange-50 rounded-lg border border-purple-200 animate-pulse"
      >
        <div className="h-4 bg-purple-300 rounded mb-3 w-32"></div>
        <div className="h-3 bg-purple-200 rounded w-full mb-2"></div>
        <div className="h-3 bg-purple-200 rounded w-5/6"></div>
      </motion.div>
    );
  }

  if (error || !marketData?.data) {
    return null;
  }

  const { data, region } = marketData;
  const isTrendPositive = data.trend === 'steigend';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-gradient-to-br from-purple-50 to-orange-50 border-purple-200 shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Home className="w-5 h-5 text-purple-600" />
              <CardTitle className="text-lg">Marktanalyse: {region}</CardTitle>
            </div>
            <span className="text-xs bg-white px-2 py-1 rounded-full text-gray-600 border border-purple-200">
              Aktuelle Daten
            </span>
          </div>
          <CardDescription className="text-xs">
            Regionale Durchschnittswerte für realistische Kontextualisierung
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {/* Durchschnittliche Brutto-Rendite */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="p-3 bg-white rounded-lg border border-purple-100"
            >
              <p className="text-xs text-gray-600 font-medium mb-1">Ø Rendite</p>
              <p className="text-2xl font-bold text-purple-600">
                {data.avgBrutoRendite}%
              </p>
              <p className="text-xs text-gray-500 mt-1">Brutto regional</p>
            </motion.div>

            {/* Durchschnittlicher Kaufpreis pro m² */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="p-3 bg-white rounded-lg border border-orange-100"
            >
              <p className="text-xs text-gray-600 font-medium mb-1">Ø Kaufpreis/m²</p>
              <p className="text-2xl font-bold text-orange-600">
                {data.avgKaufpreis.toLocaleString('de-DE')}€
              </p>
              <p className="text-xs text-gray-500 mt-1">Pro Quadratmeter</p>
            </motion.div>

            {/* Leerstandsquote */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="p-3 bg-white rounded-lg border border-green-100"
            >
              <p className="text-xs text-gray-600 font-medium mb-1">Leerstand</p>
              <p className="text-2xl font-bold text-green-600">
                {data.leerstandsquote}%
              </p>
              <p className="text-xs text-gray-500 mt-1">Regionale Quote</p>
            </motion.div>
          </div>

          {/* Markttrend */}
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-3 p-2 bg-white rounded-lg border border-gray-200 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              {isTrendPositive ? (
                <TrendingUp className="w-4 h-4 text-green-600" />
              ) : (
                <TrendingDown className="w-4 h-4 text-blue-600" />
              )}
              <span className="text-xs font-medium text-gray-700">
                Markttrend: <span className={isTrendPositive ? 'text-green-600' : 'text-blue-600'}>
                  {data.trend === 'steigend' ? 'Steigend' : 'Stabil'}
                </span>
              </span>
            </div>
            <span className="text-xs font-bold text-gray-800 bg-gray-100 px-2 py-1 rounded">
              +{data.priceChange}% YoY
            </span>
          </motion.div>

          <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg flex gap-2">
            <AlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-700">
              <strong>Tipp:</strong> Vergleiche deine Berechnung mit regionalen Durchschnitten. Eine Rendite von {data.avgBrutoRendite}% ist der Marktstandard.
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}