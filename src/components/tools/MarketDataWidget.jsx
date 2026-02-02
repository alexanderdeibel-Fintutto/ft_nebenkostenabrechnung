import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function MarketDataWidget({ region }) {
  const [marketData, setMarketData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMarketData();
    const interval = setInterval(loadMarketData, 300000); // Refresh every 5 min
    return () => clearInterval(interval);
  }, [region]);

  const loadMarketData = async () => {
    try {
      const response = await base44.functions.invoke('fetchMarketData', { region });
      if (response.data.success) {
        setMarketData(response.data.data[0]);
      }
    } catch (err) {
      console.error('Market data error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !marketData) {
    return <div className="text-center py-4 text-gray-600">📊 Marktdaten laden...</div>;
  }

  const isPositive = marketData.change_percent >= 0;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="glass hover:shadow-lg transition-all">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600 font-medium">{marketData.metric}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {marketData.value.toFixed(2)} {marketData.unit}
              </p>
            </div>
            <div
              className={`p-3 rounded-lg ${
                isPositive ? 'bg-green-100' : 'bg-red-100'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-6 h-6 text-green-600" />
              ) : (
                <TrendingDown className="w-6 h-6 text-red-600" />
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Änderung:</span>
              <span
                className={`font-semibold ${
                  isPositive ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {isPositive ? '+' : ''} {marketData.change_percent.toFixed(2)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Region:</span>
              <span className="font-semibold text-gray-900">{marketData.region}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Prognose:</span>
              <span className="text-sm font-medium text-indigo-600 flex items-center gap-1">
                <Zap className="w-4 h-4" />
                {marketData.forecast}
              </span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Quelle: {marketData.source} | Sicherheit: {marketData.confidence}%
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}