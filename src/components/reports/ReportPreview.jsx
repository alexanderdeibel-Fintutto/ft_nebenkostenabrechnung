import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, TrendingUp, DollarSign } from 'lucide-react';

export default function ReportPreview({ scenario, config }) {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatDate = () => {
    return new Date().toLocaleDateString('de-DE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Card>
      <CardHeader className="bg-gradient-to-r from-purple-50 to-orange-50">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-600" />
            Berichtsvorschau
          </CardTitle>
          <Badge>Entwurf</Badge>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Report Header */}
          <div className="border-b pb-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{config.title}</h2>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>Erstellt: {formatDate()}</span>
              <span>•</span>
              <span>Zeitraum: {config.timePeriod} Jahre</span>
            </div>
          </div>

          {/* Scenario Info */}
          <div className="grid md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Szenario-Information</h3>
              <div className="space-y-1 text-sm">
                <p><span className="text-gray-600">Titel:</span> {scenario.title}</p>
                {scenario.property_address && (
                  <p><span className="text-gray-600">Adresse:</span> {scenario.property_address}</p>
                )}
                <p><span className="text-gray-600">Kaufpreis:</span> {formatCurrency(scenario.inputs?.kaufpreis || 0)}</p>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Kernkennzahlen</h3>
              <div className="space-y-1 text-sm">
                <p><span className="text-gray-600">Brutto-Rendite:</span> <span className="font-bold text-purple-600">{scenario.results?.bruttoRendite_gesamt?.toFixed(2)}%</span></p>
                <p><span className="text-gray-600">Netto-Rendite:</span> <span className="font-bold text-orange-600">{scenario.results?.nettoRendite?.toFixed(2)}%</span></p>
                <p><span className="text-gray-600">Cashflow:</span> <span className="font-bold">{formatCurrency(scenario.results?.cashflow_jahr || 0)}/Jahr</span></p>
              </div>
            </div>
          </div>

          {/* Selected Modules */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Enthaltene Analysen</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {config.includeOverview && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium">Übersicht & Kennzahlen</span>
                  </div>
                </div>
              )}
              {config.includeFinancing && (
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-medium">Finanzierungsanalyse</span>
                  </div>
                </div>
              )}
              {config.includeCashflow && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium">Cashflow-Analyse</span>
                  </div>
                </div>
              )}
              {config.includeSensitivity && (
                <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-orange-600" />
                    <span className="text-sm font-medium">Sensitivitätsanalyse</span>
                  </div>
                </div>
              )}
              {config.includeNPV && (
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-indigo-600" />
                    <span className="text-sm font-medium">Kapitalwertanalyse</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Display Options */}
          <div className="text-sm text-gray-600">
            <p>✓ {config.includeCharts ? 'Mit Diagrammen' : 'Ohne Diagramme'}</p>
            <p>✓ {config.includeTable ? 'Mit detaillierten Tabellen' : 'Ohne detaillierte Tabellen'}</p>
          </div>

          {/* Footer Note */}
          <div className="text-xs text-gray-500 italic border-t pt-4">
            Hinweis: Dies ist eine Vorschau. Der finale Bericht enthält alle ausgewählten Analysen mit detaillierten Berechnungen und Visualisierungen.
          </div>
        </div>
      </CardContent>
    </Card>
  );
}