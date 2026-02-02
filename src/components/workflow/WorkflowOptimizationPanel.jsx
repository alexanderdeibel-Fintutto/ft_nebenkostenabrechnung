import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, TrendingUp, Clock, UserCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function WorkflowOptimizationPanel({ workflowId }) {
    const [optimization, setOptimization] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [appliedRecommendations, setAppliedRecommendations] = useState([]);

    const analyzeWorkflow = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await base44.functions.invoke('suggestWorkflowOptimizations', {
                workflowId
            });

            setOptimization(response.data.optimizations);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const applyRecommendation = (recommendation) => {
        setAppliedRecommendations([...appliedRecommendations, recommendation]);
        // In einer echten App würde dies den Workflow aktualisieren
    };

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        Workflow-Optimierungen
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {!optimization ? (
                        <Button
                            onClick={analyzeWorkflow}
                            disabled={loading}
                            className="w-full"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Analysiere Workflow...
                                </>
                            ) : (
                                'Analysiere Workflow'
                            )}
                        </Button>
                    ) : (
                        <div className="space-y-6">
                            {/* Time Optimization */}
                            {optimization.time_optimization && (
                                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-green-900 flex items-center gap-2 mb-2">
                                                <Clock className="w-4 h-4" />
                                                Zeitoptimierung möglich
                                            </h3>
                                            <div className="space-y-2 text-sm text-green-800">
                                                <p>
                                                    <strong>Aktuell:</strong> {optimization.time_optimization.current_avg_days} Tage durchschnittlich
                                                </p>
                                                <p>
                                                    <strong>Optimiert:</strong> {optimization.time_optimization.optimized_avg_days} Tage
                                                </p>
                                                <p className="text-lg font-bold text-green-700">
                                                    💾 {optimization.time_optimization.savings_percent}% Zeitersparnis
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Bottlenecks */}
                            {optimization.bottlenecks?.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 text-red-600" />
                                        Identifizierte Engpässe
                                    </h3>
                                    <div className="space-y-2">
                                        {optimization.bottlenecks.map((bottleneck, idx) => (
                                            <Alert key={idx} className="border-l-4 border-l-red-500">
                                                <AlertDescription>
                                                    <div className="space-y-1">
                                                        <p className="font-semibold text-gray-900">
                                                            Stufe {bottleneck.stage}: {bottleneck.issue}
                                                        </p>
                                                        <p className="text-sm text-gray-700">
                                                            <strong>Lösung:</strong> {bottleneck.solution}
                                                        </p>
                                                    </div>
                                                </AlertDescription>
                                            </Alert>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Parallel Opportunities */}
                            {optimization.parallel_opportunities?.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-gray-900">Parallelisierungsmöglichkeiten</h3>
                                    <div className="space-y-2">
                                        {optimization.parallel_opportunities.map((opp, idx) => (
                                            <div key={idx} className="bg-blue-50 p-3 rounded border border-blue-200">
                                                <p className="text-sm">
                                                    Stufen <strong>{opp.stages.join(', ')}</strong> können parallel laufen
                                                </p>
                                                <p className="text-xs text-blue-700 mt-1">
                                                    ⏱ {opp.potential_time_savings}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Optimal Order */}
                            {optimization.optimal_order?.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                        <UserCheck className="w-4 h-4 text-blue-600" />
                                        Optimale Prüfer-Reihenfolge
                                    </h3>
                                    <div className="space-y-2">
                                        {optimization.optimal_order.map((approver, idx) => (
                                            <div key={idx} className="flex items-start gap-3 bg-gray-50 p-3 rounded">
                                                <div className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                                                    {idx + 1}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-medium text-gray-900">{approver.email}</p>
                                                    <p className="text-sm text-gray-600">{approver.reason}</p>
                                                </div>
                                                {!appliedRecommendations.includes(idx) && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => applyRecommendation(idx)}
                                                        className="ml-auto"
                                                    >
                                                        Anwenden
                                                    </Button>
                                                )}
                                                {appliedRecommendations.includes(idx) && (
                                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Approver Recommendations */}
                            {optimization.approver_recommendations?.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-gray-900">Prüfer-Empfehlungen</h3>
                                    <div className="space-y-2">
                                        {optimization.approver_recommendations.map((rec, idx) => (
                                            <div key={idx} className="bg-yellow-50 p-3 rounded border border-yellow-200">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex-1">
                                                        <p className="text-sm">
                                                            <Badge variant="outline">{rec.current}</Badge>
                                                            {' → '}
                                                            <Badge className="bg-green-100 text-green-800">{rec.suggested}</Badge>
                                                        </p>
                                                        <p className="text-xs text-gray-600 mt-1">{rec.reason}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <Button
                                onClick={() => setOptimization(null)}
                                variant="outline"
                                className="w-full"
                            >
                                Neu analysieren
                            </Button>
                        </div>
                    )}

                    {error && (
                        <Alert className="border-red-200 bg-red-50">
                            <AlertDescription className="text-red-700">
                                Fehler bei der Analyse: {error}
                            </AlertDescription>
                        </Alert>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}