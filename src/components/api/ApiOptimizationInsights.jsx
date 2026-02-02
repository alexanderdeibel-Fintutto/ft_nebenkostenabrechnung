import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Brain, TrendingUp, AlertTriangle, Zap, Clock, Shield,
  DollarSign, CheckCircle, Loader2, RefreshCw, Activity,
  Target, AlertCircle, Info, XCircle, ChevronDown, ChevronUp
} from 'lucide-react';

export default function ApiOptimizationInsights() {
  const [loading, setLoading] = useState(false);
  const [usagePatterns, setUsagePatterns] = useState(null);
  const [optimization, setOptimization] = useState(null);
  const [alerts, setAlerts] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        analyzeAlerts();
      }, 5 * 60 * 1000); // Check every 5 minutes
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const analyzeUsagePatterns = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('analyzeApiUsageWithAI', {
        analysis_type: 'usage_patterns',
        time_period: 'letzte 30 Tage'
      });
      setUsagePatterns(response.data);
    } catch (error) {
      console.error('Usage pattern analysis error:', error);
      alert('Fehler bei der Musteranalyse');
    } finally {
      setLoading(false);
    }
  };

  const analyzeOptimization = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('analyzeApiUsageWithAI', {
        analysis_type: 'optimization'
      });
      setOptimization(response.data);
    } catch (error) {
      console.error('Optimization analysis error:', error);
      alert('Fehler bei der Optimierungsanalyse');
    } finally {
      setLoading(false);
    }
  };

  const analyzeAlerts = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('analyzeApiUsageWithAI', {
        analysis_type: 'alerts'
      });
      setAlerts(response.data);
    } catch (error) {
      console.error('Alerts analysis error:', error);
      alert('Fehler bei der Alert-Analyse');
    } finally {
      setLoading(false);
    }
  };

  const analyzeAll = async () => {
    setLoading(true);
    try {
      const [patterns, opt, al] = await Promise.all([
        base44.functions.invoke('analyzeApiUsageWithAI', {
          analysis_type: 'usage_patterns',
          time_period: 'letzte 30 Tage'
        }),
        base44.functions.invoke('analyzeApiUsageWithAI', {
          analysis_type: 'optimization'
        }),
        base44.functions.invoke('analyzeApiUsageWithAI', {
          analysis_type: 'alerts'
        })
      ]);
      setUsagePatterns(patterns.data);
      setOptimization(opt.data);
      setAlerts(al.data);
    } catch (error) {
      console.error('Full analysis error:', error);
      alert('Fehler bei der vollständigen Analyse');
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const getAlertIcon = (severity) => {
    const icons = {
      'info': <Info className="w-5 h-5 text-blue-600" />,
      'warning': <AlertTriangle className="w-5 h-5 text-yellow-600" />,
      'critical': <XCircle className="w-5 h-5 text-red-600" />
    };
    return icons[severity] || icons.info;
  };

  const getAlertColor = (severity) => {
    const colors = {
      'info': 'bg-blue-50 border-blue-200',
      'warning': 'bg-yellow-50 border-yellow-200',
      'critical': 'bg-red-50 border-red-200'
    };
    return colors[severity] || colors.info;
  };

  const getRatingColor = (rating) => {
    const colors = {
      'ausgezeichnet': 'bg-green-100 text-green-800',
      'gut': 'bg-blue-100 text-blue-800',
      'verbesserungsbedürftig': 'bg-yellow-100 text-yellow-800',
      'kritisch': 'bg-red-100 text-red-800'
    };
    return colors[rating] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-6 h-6" />
            KI-gestützte API-Optimierung
          </CardTitle>
          <p className="text-purple-100 text-sm">
            Intelligente Analyse deiner API-Nutzung mit proaktiven Empfehlungen
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={analyzeUsagePatterns}
              disabled={loading}
              className="bg-white/20 hover:bg-white/30 border-white/30"
            >
              <Activity className="w-4 h-4 mr-2" />
              Nutzungsmuster
            </Button>
            <Button
              onClick={analyzeOptimization}
              disabled={loading}
              className="bg-white/20 hover:bg-white/30 border-white/30"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Optimierung
            </Button>
            <Button
              onClick={analyzeAlerts}
              disabled={loading}
              className="bg-white/20 hover:bg-white/30 border-white/30"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Warnungen
            </Button>
            <Button
              onClick={analyzeAll}
              disabled={loading}
              className="bg-white hover:bg-white/90 text-purple-600"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Brain className="w-4 h-4 mr-2" />
              )}
              Vollanalyse
            </Button>
            <div className="flex-1" />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded"
              />
              Auto-Refresh (5min)
            </label>
          </div>
        </CardContent>
      </Card>

      <AnimatePresence>
        {/* Alerts */}
        {alerts && alerts.analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                    Proaktive Warnungen
                  </CardTitle>
                  <Badge
                    className={
                      alerts.analysis.alert_level === 'ok'
                        ? 'bg-green-100 text-green-800'
                        : alerts.analysis.alert_level === 'warnung'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }
                  >
                    {alerts.analysis.alert_level.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {alerts.analysis.alerts && alerts.analysis.alerts.length > 0 ? (
                  <div className="space-y-3">
                    {alerts.analysis.alerts.map((alert, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-lg border-2 ${getAlertColor(alert.severity)}`}
                      >
                        <div className="flex items-start gap-3">
                          {getAlertIcon(alert.severity)}
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-semibold text-gray-900">{alert.title}</h4>
                              <Badge variant="outline" className="text-xs">
                                {alert.urgency}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-700 mb-2">{alert.description}</p>
                            {alert.action_required && (
                              <div className="bg-white/50 rounded p-2 text-sm">
                                <strong>Erforderlich:</strong> {alert.action_required}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                    <p>Keine Warnungen - Alles läuft optimal! 🎉</p>
                  </div>
                )}

                {alerts.analysis.unusual_patterns && alerts.analysis.unusual_patterns.length > 0 && (
                  <div className="mt-4 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                    <h4 className="font-semibold text-indigo-900 mb-2">Ungewöhnliche Muster</h4>
                    <ul className="space-y-2">
                      {alerts.analysis.unusual_patterns.map((pattern, idx) => (
                        <li key={idx} className="text-sm text-indigo-800 flex items-start gap-2">
                          <Badge variant="outline" className={
                            pattern.risk_level === 'hoch' ? 'bg-red-100 text-red-800' :
                            pattern.risk_level === 'mittel' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }>
                            {pattern.risk_level}
                          </Badge>
                          <span>{pattern.pattern}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {alerts.analysis.cost_projection && (
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <h4 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Kostenprojektion
                    </h4>
                    <p className="text-sm text-green-800">{alerts.analysis.cost_projection}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Usage Patterns */}
        {usagePatterns && usagePatterns.analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-600" />
                  Nutzungsmuster & Spitzenlastzeiten
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-700">{usagePatterns.analysis.summary}</p>

                {usagePatterns.analysis.peak_times && usagePatterns.analysis.peak_times.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">🕐 Spitzenlastzeiten</h4>
                    <div className="grid gap-3">
                      {usagePatterns.analysis.peak_times.map((peak, idx) => (
                        <div key={idx} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-blue-900">{peak.timeframe}</span>
                            <Badge className={
                              peak.usage_intensity === 'hoch' ? 'bg-red-100 text-red-800' :
                              peak.usage_intensity === 'mittel' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }>
                              {peak.usage_intensity}
                            </Badge>
                          </div>
                          <p className="text-sm text-blue-800">{peak.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {usagePatterns.analysis.patterns && usagePatterns.analysis.patterns.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">📊 Erkannte Muster</h4>
                    <div className="space-y-3">
                      {usagePatterns.analysis.patterns.map((pattern, idx) => (
                        <div key={idx} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <h5 className="font-semibold text-gray-900 mb-1">{pattern.pattern_type}</h5>
                          <p className="text-sm text-gray-700 mb-2">{pattern.description}</p>
                          {pattern.recommendation && (
                            <div className="text-sm text-indigo-700 bg-indigo-50 p-2 rounded">
                              <strong>💡 Empfehlung:</strong> {pattern.recommendation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {usagePatterns.analysis.anomalies && usagePatterns.analysis.anomalies.length > 0 && (
                  <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <h4 className="font-semibold text-orange-900 mb-2 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      Anomalien
                    </h4>
                    <ul className="space-y-2">
                      {usagePatterns.analysis.anomalies.map((anomaly, idx) => (
                        <li key={idx} className="text-sm text-orange-800">
                          <Badge variant="outline" className={
                            anomaly.severity === 'hoch' ? 'bg-red-100 text-red-800' :
                            anomaly.severity === 'mittel' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }>
                            {anomaly.type}
                          </Badge>
                          {' '}{anomaly.description}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Optimization Recommendations */}
        {optimization && optimization.analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    Optimierungsempfehlungen
                  </CardTitle>
                  <Badge className={getRatingColor(optimization.analysis.rating)}>
                    {optimization.analysis.rating.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="text-4xl font-bold text-green-600">
                    {optimization.analysis.overall_score}/10
                  </div>
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full"
                        style={{ width: `${optimization.analysis.overall_score * 10}%` }}
                      />
                    </div>
                  </div>
                </div>

                {optimization.analysis.quick_wins && optimization.analysis.quick_wins.length > 0 && (
                  <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <h4 className="font-semibold text-yellow-900 mb-2 flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Quick Wins
                    </h4>
                    <ul className="space-y-1">
                      {optimization.analysis.quick_wins.map((win, idx) => (
                        <li key={idx} className="text-sm text-yellow-800 flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <span>{win}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {optimization.analysis.recommendations && optimization.analysis.recommendations.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Detaillierte Empfehlungen</h4>
                    {optimization.analysis.recommendations.map((rec, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-white rounded-lg border-l-4"
                        style={{
                          borderLeftColor:
                            rec.priority === 'hoch' ? '#ef4444' :
                            rec.priority === 'mittel' ? '#f59e0b' : '#10b981'
                        }}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h5 className="font-semibold text-gray-900">{rec.category}</h5>
                          <div className="flex gap-2">
                            <Badge variant="outline">{rec.priority} Priorität</Badge>
                            <Badge variant="outline" className={
                              rec.implementation_difficulty === 'einfach' ? 'bg-green-100 text-green-800' :
                              rec.implementation_difficulty === 'mittel' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }>
                              {rec.implementation_difficulty}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">{rec.recommendation}</p>
                        <div className="text-sm text-green-700 bg-green-50 p-2 rounded">
                          <strong>💰 Erwarteter Nutzen:</strong> {rec.expected_benefit}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {optimization.analysis.cost_savings_potential && (
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <h4 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Einsparpotenzial
                    </h4>
                    <p className="text-sm text-green-800">{optimization.analysis.cost_savings_potential}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Metadata */}
      {(usagePatterns?.metadata || optimization?.metadata || alerts?.metadata) && (
        <Card className="bg-gray-50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>
                Letzte Analyse: {new Date(
                  alerts?.metadata?.timestamp ||
                  optimization?.metadata?.timestamp ||
                  usagePatterns?.metadata?.timestamp
                ).toLocaleString('de-DE')}
              </span>
              <Button
                onClick={analyzeAll}
                variant="ghost"
                size="sm"
                disabled={loading}
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Aktualisieren
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}