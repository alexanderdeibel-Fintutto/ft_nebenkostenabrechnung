import React from 'react';
import { AlertTriangle, CheckCircle, AlertCircle, TrendingDown } from 'lucide-react';

export default function RiskIndicatorWidget({ scenarios, stats, loading }) {
  if (loading) {
    return <div className="space-y-3">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
      ))}
    </div>;
  }

  const risks = [];

  // Check for low performing scenarios
  const lowPerformers = scenarios.filter(s => (s.results?.nettoRendite || 0) < 2);
  if (lowPerformers.length > 0) {
    risks.push({
      level: 'high',
      icon: AlertTriangle,
      title: 'Niedrige Renditen',
      description: `${lowPerformers.length} Szenario(en) mit Netto-Rendite unter 2%`,
      count: lowPerformers.length
    });
  }

  // Check for negative cashflow
  const negativeCashflow = scenarios.filter(s => (s.results?.cashflow_monat || 0) < 0);
  if (negativeCashflow.length > 0) {
    risks.push({
      level: 'medium',
      icon: TrendingDown,
      title: 'Negativer Cashflow',
      description: `${negativeCashflow.length} Szenario(en) mit monatlichem Verlust`,
      count: negativeCashflow.length
    });
  }

  // Check for high investment concentration
  if (stats.total > 0 && stats.totalInvestment > 0) {
    const avgInvestment = stats.totalInvestment / stats.total;
    const highInvestment = scenarios.filter(s => 
      (s.results?.gesamtinvestition || 0) > avgInvestment * 1.5
    );
    
    if (highInvestment.length > stats.total * 0.3) {
      risks.push({
        level: 'medium',
        icon: AlertCircle,
        title: 'Hohe Investitionskonzentration',
        description: 'Einige Szenarien binden viel Kapital',
        count: highInvestment.length
      });
    }
  }

  // Positive indicator
  if (stats.positiveCount > stats.total * 0.6) {
    risks.push({
      level: 'positive',
      icon: CheckCircle,
      title: 'Starkes Portfolio',
      description: `${stats.positiveCount} von ${stats.total} Szenarien mit sehr guter Rendite`,
      count: stats.positiveCount
    });
  }

  const levelConfig = {
    high: { color: 'red', bgColor: 'bg-red-50', textColor: 'text-red-700', iconColor: 'text-red-600' },
    medium: { color: 'yellow', bgColor: 'bg-yellow-50', textColor: 'text-yellow-700', iconColor: 'text-yellow-600' },
    low: { color: 'blue', bgColor: 'bg-blue-50', textColor: 'text-blue-700', iconColor: 'text-blue-600' },
    positive: { color: 'green', bgColor: 'bg-green-50', textColor: 'text-green-700', iconColor: 'text-green-600' }
  };

  if (risks.length === 0) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
        <p className="text-gray-600">Keine signifikanten Risiken erkannt</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {risks.map((risk, index) => {
        const Icon = risk.icon;
        const config = levelConfig[risk.level];
        
        return (
          <div key={index} className={`${config.bgColor} p-3 rounded-lg border border-${config.color}-200`}>
            <div className="flex items-start gap-3">
              <Icon className={`w-5 h-5 ${config.iconColor} flex-shrink-0 mt-0.5`} />
              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm ${config.textColor}`}>{risk.title}</p>
                <p className="text-xs text-gray-600 mt-1">{risk.description}</p>
              </div>
              {risk.count && (
                <span className={`${config.textColor} font-bold text-lg`}>
                  {risk.count}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}