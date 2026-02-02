import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, TrendingDown, RefreshCw, Loader2, AlertCircle,
  Map, Brain, Target, Filter, X
} from 'lucide-react';

const REGIONS = ['Bayern', 'Berlin', 'NRW', 'BW', 'Hessen'];
const DATA_TYPES = [
  { value: 'rent_prices', label: 'Mietpreise', icon: '🏠' },
  { value: 'property_prices', label: 'Kaufpreise', icon: '💰' },
  { value: 'market_trend', label: 'Markttrends', icon: '📈' }
];

export default function MarketDataView() {
  const [marketData, setMarketData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState('Bayern');
  const [selectedTypes, setSelectedTypes] = useState(['rent_prices', 'property_prices']);
  const [showImpact, setShowImpact] = useState(false);

  useEffect(() => {
    loadMarketData();
  }, []);

  const loadMarketData = async () => {
    try {
      const data = await base44.entities.MarketData.filter({}, '-timestamp', 50);
      setMarketData(data);
    } catch (error) {
      console.error('Error loading market data:', error);
    }
  };

  const handleFetchNewData = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('fetchAndAnalyzeMarketData', {
        region: selectedRegion,
        data_types: selectedTypes
      });

      if (response.data?.success) {
        await loadMarketData();
        
        // Trigger market data workflows
        if (response.data?.market_data) {
          for (const data of response.data.market_data) {
            try {
              await base44.functions.invoke('triggerWorkflowsOnMarketData', {
                market_data: data
              });
            } catch (workflowError) {
              console.error('Workflow trigger error:', workflowError);
            }
          }
        }
        
        alert('✅ Marktdaten aktualisiert! ' + response.data?.affected_scenarios_count + ' Szenarien sind betroffen.');
      }
    } catch (error) {
      console.error('Error fetching market data:', error);
      alert('Fehler beim Abrufen von Marktdaten');
    } finally {
      setLoading(false);
    }
  };

  const filteredData = marketData.filter(
    d => d.region === selectedRegion && selectedTypes.includes(d.data_type)
  );

  const toggleDataType = (type) => {
    setSelectedTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <CardTitle className="flex items-center gap-2">
              <Map className="w-5 h-5 text-indigo-600" />
              Echtzeit-Marktdaten
            </CardTitle>
            <Button
              onClick={handleFetchNewData}
              disabled={loading}
              className="gap-2 bg-indigo-600"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Wird aktualisiert...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Daten abrufen
                </>
              )}
            </Button>
          </div>

          {/* Region Filter */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-700">Region</p>
            <div className="flex flex-wrap gap-2">
              {REGIONS.map(region => (
                <button
                  key={region}
                  onClick={() => setSelectedRegion(region)}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    selectedRegion === region
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>

          {/* Data Type Filter */}
          <div className="space-y-2 mt-4">
            <p className="text-sm font-semibold text-gray-700">Datentypen</p>
            <div className="flex flex-wrap gap-2">
              {DATA_TYPES.map(type => (
                <button
                  key={type.value}
                  onClick={() => toggleDataType(type.value)}
                  className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                    selectedTypes.includes(type.value)
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>{type.icon}</span>
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Show Impact Toggle */}
          <div className="mt-4 flex items-center gap-2">
            <input
              type="checkbox"
              checked={showImpact}
              onChange={(e) => setShowImpact(e.target.checked)}
              id="show-impact"
              className="rounded"
            />
            <label htmlFor="show-impact" className="text-sm font-medium text-gray-700 cursor-pointer">
              Auswirkungen auf Szenarien anzeigen
            </label>
          </div>
        </CardHeader>
      </Card>

      {/* Market Data Cards */}
      <AnimatePresence>
        {filteredData.length === 0 ? (
          <Card>
            <CardContent className="pt-12 text-center pb-12">
              <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">Keine Marktdaten verfügbar. Klicke auf "Daten abrufen".</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredData.map((data, idx) => {
              const isPositive = data.change_percent > 0;
              const dataTypeLabel = DATA_TYPES.find(t => t.value === data.data_type)?.label || data.data_type;

              return (
                <motion.div
                  key={data.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        {/* Main Data */}
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">{dataTypeLabel}</h3>
                            <p className="text-sm text-gray-600">{data.metric}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-3xl font-bold text-gray-900">
                              {new Intl.NumberFormat('de-DE').format(data.value)}
                              <span className="text-lg text-gray-600 ml-1">{data.unit}</span>
                            </div>
                            <div className={`flex items-center justify-end gap-1 mt-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                              {isPositive ? (
                                <TrendingUp className="w-4 h-4" />
                              ) : (
                                <TrendingDown className="w-4 h-4" />
                              )}
                              <span className="font-semibold">{Math.abs(data.change_percent).toFixed(2)}%</span>
                            </div>
                          </div>
                        </div>

                        {/* Comparison */}
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-xs text-gray-600">Vorheriger Wert</p>
                          <p className="font-medium text-gray-900">
                            {new Intl.NumberFormat('de-DE').format(data.previous_value)} {data.unit}
                          </p>
                        </div>

                        {/* AI Forecast */}
                        {data.forecast && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <div className="flex items-start gap-2 mb-2">
                              <Brain className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="text-xs font-semibold text-blue-900">KI-Analyse</p>
                                <p className="text-sm text-blue-800">{data.forecast}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-full bg-blue-200 rounded-full h-2">
                                <div
                                  className="bg-blue-600 h-2 rounded-full"
                                  style={{ width: `${data.confidence}%` }}
                                ></div>
                              </div>
                              <span className="text-xs font-medium text-blue-700 flex-shrink-0">
                                {data.confidence}%
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Affected Scenarios */}
                        {showImpact && data.affected_scenarios && data.affected_scenarios.length > 0 && (
                          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <Target className="w-4 h-4 text-orange-600" />
                              <p className="text-sm font-semibold text-orange-900">
                                {data.affected_scenarios.length} Szenarien betroffen
                              </p>
                            </div>
                            <div className="space-y-2">
                              {data.affected_scenarios.slice(0, 3).map((scenario, sIdx) => (
                                <div
                                  key={sIdx}
                                  className={`text-xs p-2 rounded ${
                                    scenario.impact_type === 'positive'
                                      ? 'bg-green-100 text-green-800'
                                      : scenario.impact_type === 'negative'
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-medium">{scenario.scenario_title}</span>
                                    <span className="font-bold">
                                      {scenario.impact_type === 'positive' ? '+' : ''}
                                      {scenario.impact_percent}%
                                    </span>
                                  </div>
                                </div>
                              ))}
                              {data.affected_scenarios.length > 3 && (
                                <p className="text-xs text-gray-600 italic">
                                  +{data.affected_scenarios.length - 3} weitere Szenarien
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Meta Info */}
                        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-200">
                          <span>{data.source}</span>
                          <span>{new Date(data.timestamp).toLocaleString('de-DE')}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* Market Summary Stats */}
      {filteredData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Marktübersicht {selectedRegion}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-xs text-gray-600">Datenaktualisierungen</p>
                <p className="text-2xl font-bold text-blue-600">{filteredData.length}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-xs text-gray-600">Positive Trends</p>
                <p className="text-2xl font-bold text-green-600">
                  {filteredData.filter(d => d.change_percent > 0).length}
                </p>
              </div>
              <div className="bg-red-50 rounded-lg p-4">
                <p className="text-xs text-gray-600">Negative Trends</p>
                <p className="text-2xl font-bold text-red-600">
                  {filteredData.filter(d => d.change_percent < 0).length}
                </p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-xs text-gray-600">Betroffene Szenarien</p>
                <p className="text-2xl font-bold text-purple-600">
                  {filteredData.reduce((sum, d) => sum + (d.affected_scenarios?.length || 0), 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}