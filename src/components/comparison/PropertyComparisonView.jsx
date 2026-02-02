import React, { useState } from 'react';
import { useComparison } from './ComparisonContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  X, TrendingUp, DollarSign, Home, BarChart3, 
  Percent, Calendar, Brain, CheckCircle, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PropertyComparisonView() {
  const { comparisonProperties, removeFromComparison, clearComparison } = useComparison();
  const [expandedAI, setExpandedAI] = useState({});

  if (comparisonProperties.length === 0) {
    return (
      <div className="text-center py-16">
        <Home className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Noch keine Immobilien im Vergleich</h3>
        <p className="text-gray-500">Füge Immobilien aus deinen Berechnungen hinzu, um sie zu vergleichen.</p>
      </div>
    );
  }

  const metrics = [
    { 
      key: 'bruttoRendite', 
      label: 'Brutto-Rendite', 
      icon: Percent, 
      format: (val) => `${val?.toFixed(2)}%`,
      color: 'text-green-600'
    },
    { 
      key: 'nettoRendite', 
      label: 'Netto-Rendite', 
      icon: TrendingUp, 
      format: (val) => `${val?.toFixed(2)}%`,
      color: 'text-blue-600'
    },
    { 
      key: 'kaufpreis', 
      label: 'Kaufpreis', 
      icon: DollarSign, 
      format: (val) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val),
      color: 'text-purple-600'
    },
    { 
      key: 'cashflow', 
      label: 'Cashflow/Monat', 
      icon: BarChart3, 
      format: (val) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val),
      color: 'text-orange-600'
    },
    { 
      key: 'eigenkapitalrendite', 
      label: 'EK-Rendite', 
      icon: TrendingUp, 
      format: (val) => `${val?.toFixed(2)}%`,
      color: 'text-indigo-600'
    },
    { 
      key: 'kaufpreisfaktor', 
      label: 'Kaufpreisfaktor', 
      icon: Calendar, 
      format: (val) => val?.toFixed(1),
      color: 'text-pink-600'
    }
  ];

  const getBestValue = (metricKey) => {
    const values = comparisonProperties.map(p => p.results?.[metricKey] || 0);
    if (metricKey === 'kaufpreis' || metricKey === 'kaufpreisfaktor') {
      return Math.min(...values);
    }
    return Math.max(...values);
  };

  const isBestValue = (property, metricKey) => {
    const value = property.results?.[metricKey] || 0;
    return value === getBestValue(metricKey);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Immobilien-Vergleich</h2>
          <p className="text-gray-500 mt-1">{comparisonProperties.length} von 4 Immobilien</p>
        </div>
        <Button onClick={clearComparison} variant="outline" size="sm">
          <X className="w-4 h-4 mr-2" />
          Alle entfernen
        </Button>
      </div>

      {/* Comparison Grid */}
      <div className="overflow-x-auto">
        <div className="inline-flex gap-4 min-w-full">
          <AnimatePresence>
            {comparisonProperties.map((property, index) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-shrink-0 w-72"
              >
                <Card className="h-full border-2 hover:border-indigo-200 transition-colors">
                  <CardHeader className="pb-3 border-b bg-gradient-to-br from-slate-50 to-indigo-50">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate">{property.title}</CardTitle>
                        <p className="text-xs text-gray-500 mt-1 truncate">{property.address}</p>
                      </div>
                      <button
                        onClick={() => removeFromComparison(property.id)}
                        className="flex-shrink-0 p-1 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4 text-gray-400 hover:text-red-600" />
                      </button>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={`mt-2 ${
                        property.results?.bewertung === 'Sehr gut' ? 'bg-green-50 text-green-700 border-green-200' :
                        property.results?.bewertung === 'Gut' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        property.results?.bewertung === 'Befriedigend' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                        'bg-orange-50 text-orange-700 border-orange-200'
                      }`}
                    >
                      {property.results?.bewertung || 'N/A'}
                    </Badge>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-3">
                    {metrics.map(metric => {
                      const value = property.results?.[metric.key];
                      const isBest = isBestValue(property, metric.key);
                      return (
                        <div 
                          key={metric.key}
                          className={`flex items-center justify-between p-2 rounded-lg transition-colors ${
                            isBest ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <metric.icon className={`w-4 h-4 ${metric.color}`} />
                            <span className="text-xs text-gray-600">{metric.label}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-gray-900">
                              {value !== undefined ? metric.format(value) : 'N/A'}
                            </span>
                            {isBest && <CheckCircle className="w-4 h-4 text-green-600" />}
                          </div>
                        </div>
                      );
                    })}

                    {/* KI Analysis Summary */}
                    {property.aiSummary && (
                      <div className="mt-4 pt-4 border-t">
                        <button
                          onClick={() => setExpandedAI(prev => ({ ...prev, [property.id]: !prev[property.id] }))}
                          className="flex items-center gap-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700 mb-2"
                        >
                          <Brain className="w-4 h-4" />
                          KI-Analyse {expandedAI[property.id] ? '▼' : '▶'}
                        </button>
                        <AnimatePresence>
                          {expandedAI[property.id] && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="text-xs text-gray-600 line-clamp-4"
                            >
                              {property.aiSummary}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Winner Highlight */}
      {comparisonProperties.length >= 2 && (
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-green-900 mb-2">Empfehlung basierend auf Netto-Rendite</h3>
                {(() => {
                  const best = comparisonProperties.reduce((prev, current) => 
                    (current.results?.nettoRendite || 0) > (prev.results?.nettoRendite || 0) ? current : prev
                  );
                  return (
                    <p className="text-sm text-green-800">
                      <span className="font-semibold">{best.title}</span> bietet mit {best.results?.nettoRendite?.toFixed(2)}% die höchste Netto-Rendite 
                      und scheint die beste Investment-Option zu sein.
                    </p>
                  );
                })()}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}