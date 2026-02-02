import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, TrendingUp, Calendar, Trash2, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function SavedCalculationsWidget({ scenarios = [] }) {
  const navigate = useNavigate();

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const handleView = (scenario) => {
    const params = new URLSearchParams({
      data: JSON.stringify({
        formInputs: scenario.inputs,
        results: scenario.results,
        premiumResults: scenario.premiumResults,
        calculationId: scenario.id,
        scenarioId: scenario.id
      })
    });
    navigate(createPageUrl('ToolResult') + '?' + params.toString());
  };

  if (scenarios.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Gespeicherte Berechnungen
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>Noch keine Berechnungen gespeichert</p>
            <Button
              className="mt-4"
              onClick={() => navigate(createPageUrl('Tool'))}
            >
              Erste Berechnung starten
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Gespeicherte Berechnungen
          <Badge variant="secondary" className="ml-auto">{scenarios.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {scenarios.slice(0, 5).map((scenario, index) => (
            <motion.div
              key={scenario.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="p-4 border border-gray-200 rounded-xl hover:border-purple-300 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-gray-900 truncate">
                      {scenario.title || 'Berechnung'}
                    </h4>
                    {scenario.is_favorite && <span className="text-yellow-500">⭐</span>}
                  </div>
                  {scenario.property_address && (
                    <p className="text-xs text-gray-500 mb-2 truncate">{scenario.property_address}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(scenario.created_date)}
                    </span>
                    {scenario.results?.nettoRendite && (
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        {scenario.results.nettoRendite.toFixed(2)}% Rendite
                      </span>
                    )}
                    {scenario.results?.gesamtinvestition && (
                      <span>
                        {formatCurrency(scenario.results.gesamtinvestition)}
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleView(scenario)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Eye className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          ))}
          {scenarios.length > 5 && (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => navigate(createPageUrl('SavedScenarios'))}
            >
              Alle {scenarios.length} Berechnungen anzeigen
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}