import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  PlayCircle, CheckCircle, XCircle, AlertCircle, 
  Code, FileText, Zap, Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WorkflowTestMode({ rule, onClose }) {
  const [testing, setTesting] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [testScenario, setTestScenario] = useState(null);
  const [customConditions, setCustomConditions] = useState({
    nettoRendite: 5,
    bruttoRendite_gesamt: 6,
    cashflow_jaehrlich: 1000
  });

  const handleDryRun = async () => {
    setTesting(true);
    try {
      const response = await base44.functions.invoke('testWorkflowRule', {
        rule_id: rule.id,
        test_scenario: testScenario,
        custom_conditions: customConditions,
        dry_run: true
      });

      setTestResults(response.data);
    } catch (error) {
      console.error('Test error:', error);
      setTestResults({
        success: false,
        error: error.message
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <PlayCircle className="w-6 h-6 text-indigo-600" />
              Workflow testen: {rule.name}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Test Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-600" />
                Test-Konfiguration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Test-Metrikwerte
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-gray-600">Netto-Rendite (%)</label>
                    <input
                      type="number"
                      value={customConditions.nettoRendite}
                      onChange={(e) => setCustomConditions({
                        ...customConditions,
                        nettoRendite: parseFloat(e.target.value)
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded mt-1"
                      step="0.1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Brutto-Rendite (%)</label>
                    <input
                      type="number"
                      value={customConditions.bruttoRendite_gesamt}
                      onChange={(e) => setCustomConditions({
                        ...customConditions,
                        bruttoRendite_gesamt: parseFloat(e.target.value)
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded mt-1"
                      step="0.1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Cashflow/Jahr (€)</label>
                    <input
                      type="number"
                      value={customConditions.cashflow_jaehrlich}
                      onChange={(e) => setCustomConditions({
                        ...customConditions,
                        cashflow_jaehrlich: parseFloat(e.target.value)
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded mt-1"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-blue-900">Dry-Run Modus</p>
                    <p className="text-sm text-blue-700 mt-1">
                      Dieser Test führt die Regel aus, ohne tatsächliche Änderungen vorzunehmen.
                      Alle Aktionen werden simuliert und protokolliert.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rule Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Code className="w-5 h-5 text-purple-600" />
                Regel-Vorschau
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Trigger</h4>
                  <Badge variant="outline">{rule.trigger_type}</Badge>
                </div>
                
                {rule.conditions && rule.conditions.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Bedingungen</h4>
                    <div className="space-y-1">
                      {rule.conditions.map((cond, idx) => (
                        <div key={idx} className="text-sm bg-gray-50 rounded px-3 py-2">
                          {cond.metric} {cond.operator} {cond.value}
                          {cond.logic_operator && idx < rule.conditions.length - 1 && (
                            <span className="ml-2 font-bold text-indigo-600">{cond.logic_operator}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {rule.market_trigger_config && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Marktdaten-Trigger</h4>
                    <div className="text-sm bg-purple-50 rounded px-3 py-2">
                      Region: {rule.market_trigger_config.region}<br />
                      Datentyp: {rule.market_trigger_config.data_type}<br />
                      Schwellwert: {rule.market_trigger_config.change_threshold}%<br />
                      Richtung: {rule.market_trigger_config.change_direction}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Aktionen</h4>
                  <div className="flex flex-wrap gap-2">
                    {rule.actions.map((action, idx) => (
                      <Badge key={idx} className="bg-indigo-100 text-indigo-700">
                        {action.action_type}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Test Button */}
          <Button
            onClick={handleDryRun}
            disabled={testing}
            className="w-full bg-indigo-600 hover:bg-indigo-700"
            size="lg"
          >
            {testing ? (
              <>
                <Zap className="w-5 h-5 mr-2 animate-spin" />
                Teste Workflow...
              </>
            ) : (
              <>
                <PlayCircle className="w-5 h-5 mr-2" />
                Dry-Run starten
              </>
            )}
          </Button>

          {/* Test Results */}
          <AnimatePresence>
            {testResults && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className={testResults.success ? 'border-green-200' : 'border-red-200'}>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {testResults.success ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      Test-Ergebnisse
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {testResults.error ? (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-800 font-semibold">Fehler</p>
                        <p className="text-red-600 text-sm mt-1">{testResults.error}</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Condition Evaluation */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">Bedingungen erfüllt?</h4>
                          <Badge className={testResults.conditions_met ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                            {testResults.conditions_met ? 'Ja ✓' : 'Nein ✗'}
                          </Badge>
                        </div>

                        {/* Actions Executed */}
                        {testResults.actions_executed && testResults.actions_executed.length > 0 && (
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-2">Aktionen (simuliert)</h4>
                            <div className="space-y-2">
                              {testResults.actions_executed.map((action, idx) => (
                                <div key={idx} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                  <div className="flex items-center gap-2">
                                    <Zap className="w-4 h-4 text-blue-600" />
                                    <span className="font-medium text-blue-900">{action.action_type}</span>
                                  </div>
                                  {action.details && (
                                    <p className="text-sm text-blue-700 mt-1">{action.details}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Execution Log */}
                        {testResults.execution_log && (
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-2">Ausführungs-Log</h4>
                            <div className="bg-gray-900 text-gray-100 rounded-lg p-4 font-mono text-sm overflow-x-auto">
                              {testResults.execution_log.map((log, idx) => (
                                <div key={idx}>{log}</div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}