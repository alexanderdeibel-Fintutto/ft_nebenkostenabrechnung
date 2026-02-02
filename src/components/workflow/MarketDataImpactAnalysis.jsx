import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Globe, AlertTriangle, 
  Target, Building2, DollarSign, Percent, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MarketDataImpactAnalysis() {
  const [marketData, setMarketData] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [selectedDataType, setSelectedDataType] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [mData, sData] = await Promise.all([
        base44.entities.MarketData.list('-timestamp', 50),
        base44.entities.Scenario.list('-created_date_scenario', 100)
      ]);
      setMarketData(mData);
      setScenarios(sData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter market data
  const filteredMarketData = marketData.filter(md => {
    const regionMatch = selectedRegion === 'all' || md.region === selectedRegion;
    const typeMatch = selectedDataType === 'all' || md.data_type === selectedDataType;
    return regionMatch && typeMatch;
  });

  // Calculate impact statistics
  const totalAffectedScenarios = filteredMarketData.reduce((sum, md) => 
    sum + (md.affected_scenarios?.length || 0), 0
  );

  const avgImpact = filteredMarketData.reduce((sum, md) => 
    sum + Math.abs(md.change_percent || 0), 0
  ) / (filteredMarketData.length || 1);

  const positiveImpacts = filteredMarketData.filter(md => (md.change_percent || 0) > 0).length;
  const negativeImpacts = filteredMarketData.filter(md => (md.change_percent || 0) < 0).length;

  // Prepare trend data
  const trendData = filteredMarketData
    .slice(0, 10)
    .reverse()
    .map(md => ({
      date: new Date(md.timestamp).toLocaleDateString('de-DE', { month: 'short', day: 'numeric' }),
      value: md.value,
      change: md.change_percent
    }));

  // Group by region
  const regionImpacts = marketData.reduce((acc, md) => {
    if (!acc[md.region]) {
      acc[md.region] = { region: md.region, positive: 0, negative: 0, total: 0 };
    }
    if ((md.change_percent || 0) > 0) acc[md.region].positive++;
    if ((md.change_percent || 0) < 0) acc[md.region].negative++;
    acc[md.region].total++;
    return acc;
  }, {});

  const regionData = Object.values(regionImpacts);

  // Get regions and data types for filters
  const regions = ['all', ...new Set(marketData.map(md => md.region))];
  const dataTypes = ['all', ...new Set(marketData.map(md => md.data_type))];

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Lade Marktdaten-Analyse...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Globe className="w-6 h-6 text-blue-600" />
            Marktdaten-Impact-Analyse
          </h2>
          <Button onClick={loadData} variant="outline" size="sm">
            Aktualisieren
          </Button>
        </div>
        <div className="flex gap-3">
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
          >
            {regions.map(r => (
              <option key={r} value={r}>
                {r === 'all' ? 'Alle Regionen' : r}
              </option>
            ))}
          </select>
          <select
            value={selectedDataType}
            onChange={(e) => setSelectedDataType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
          >
            {dataTypes.map(dt => (
              <option key={dt} value={dt}>
                {dt === 'all' ? 'Alle Datentypen' : getDataTypeLabel(dt)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Betroffene Szenarien</p>
                  <p className="text-3xl font-bold text-gray-900">{totalAffectedScenarios}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Ø Veränderung</p>
                  <p className="text-3xl font-bold text-gray-900">{avgImpact.toFixed(1)}%</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <Percent className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Positive Trends</p>
                  <p className="text-3xl font-bold text-green-600">{positiveImpacts}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Negative Trends</p>
                  <p className="text-3xl font-bold text-red-600">{negativeImpacts}</p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <TrendingDown className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Market Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Marktwert-Entwicklung
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#3b82f6" 
                  fill="#93c5fd" 
                  name="Wert"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Regional Impact */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-indigo-600" />
              Regionale Verteilung
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={regionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="region" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="positive" fill="#10b981" name="Positiv" />
                <Bar dataKey="negative" fill="#ef4444" name="Negativ" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Market Changes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            Aktuelle Marktveränderungen
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredMarketData.slice(0, 10).map((md, idx) => (
              <motion.div
                key={md.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      (md.change_percent || 0) > 0 ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {(md.change_percent || 0) > 0 ? (
                        <TrendingUp className="w-5 h-5 text-green-600" />
                      ) : (
                        <TrendingDown className="w-5 h-5 text-red-600" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {md.region} - {getDataTypeLabel(md.data_type)}
                      </h4>
                      <p className="text-sm text-gray-600">{md.metric}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${
                      (md.change_percent || 0) > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {(md.change_percent || 0) > 0 ? '+' : ''}{md.change_percent?.toFixed(1)}%
                    </p>
                    <p className="text-sm text-gray-500">
                      {md.value} {md.unit}
                    </p>
                  </div>
                </div>
                
                {md.affected_scenarios && md.affected_scenarios.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-600 mb-2">
                      Betroffene Szenarien ({md.affected_scenarios.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {md.affected_scenarios.slice(0, 3).map(as => (
                        <Badge key={as.scenario_id} variant="outline" className="text-xs">
                          {as.scenario_title}
                          <span className={`ml-1 ${
                            as.impact_type === 'positive' ? 'text-green-600' : 
                            as.impact_type === 'negative' ? 'text-red-600' : 'text-gray-600'
                          }`}>
                            {as.impact_percent > 0 ? '+' : ''}{as.impact_percent?.toFixed(1)}%
                          </span>
                        </Badge>
                      ))}
                      {md.affected_scenarios.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{md.affected_scenarios.length - 3} weitere
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {md.forecast && (
                  <div className="mt-3 p-2 bg-blue-50 rounded text-sm text-blue-900">
                    <strong>KI-Prognose:</strong> {md.forecast}
                    {md.confidence && (
                      <span className="ml-2 text-xs text-blue-600">
                        (Konfidenz: {md.confidence}%)
                      </span>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getDataTypeLabel(type) {
  const labels = {
    rent_prices: 'Mietpreise',
    property_prices: 'Kaufpreise',
    market_trend: 'Markttrends',
    interest_rate: 'Zinssätze'
  };
  return labels[type] || type;
}