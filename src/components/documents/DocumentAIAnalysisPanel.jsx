import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle, FileText, Loader2, AlertCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function DocumentAIAnalysisPanel({ document, documentContent }) {
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const analyzeDocument = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await base44.functions.invoke('analyzeDocumentWithAI', {
                documentId: document.id,
                documentContent,
                documentType: document.document_type
            });

            setAnalysis(response.data.analysis);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'high':
                return 'bg-red-100 text-red-800';
            case 'medium':
                return 'bg-yellow-100 text-yellow-800';
            case 'low':
                return 'bg-green-100 text-green-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        KI-Dokumentenanalyse
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {!analysis ? (
                        <Button
                            onClick={analyzeDocument}
                            disabled={loading}
                            className="w-full"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Analysiere Dokument...
                                </>
                            ) : (
                                'Analysiere mit KI'
                            )}
                        </Button>
                    ) : (
                        <div className="space-y-4">
                            {/* Summary */}
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                <h3 className="font-semibold text-blue-900 mb-2">Zusammenfassung</h3>
                                <p className="text-blue-800 text-sm">{analysis.summary}</p>
                            </div>

                            {/* Key Information */}
                            {analysis.key_information && (
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-gray-900">Wichtige Informationen</h3>
                                    {analysis.key_information.names?.length > 0 && (
                                        <div>
                                            <p className="text-xs font-semibold text-gray-600">Namen:</p>
                                            <div className="flex gap-2 flex-wrap">
                                                {analysis.key_information.names.map((name, idx) => (
                                                    <Badge key={idx} variant="secondary">{name}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {analysis.key_information.dates?.length > 0 && (
                                        <div>
                                            <p className="text-xs font-semibold text-gray-600">Wichtige Daten:</p>
                                            <div className="flex gap-2 flex-wrap">
                                                {analysis.key_information.dates.map((date, idx) => (
                                                    <Badge key={idx} variant="outline">{date}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {analysis.key_information.amounts?.length > 0 && (
                                        <div>
                                            <p className="text-xs font-semibold text-gray-600">Beträge:</p>
                                            <div className="flex gap-2 flex-wrap">
                                                {analysis.key_information.amounts.map((amount, idx) => (
                                                    <Badge key={idx} className="bg-green-100 text-green-800">{amount}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Risks */}
                            {analysis.risks?.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                        <AlertTriangle className="w-4 h-4 text-red-600" />
                                        Identifizierte Risiken
                                    </h3>
                                    <div className="space-y-2">
                                        {analysis.risks.map((risk, idx) => (
                                            <Alert key={idx} className={`border-l-4 ${risk.severity === 'high' ? 'border-l-red-500' : 'border-l-yellow-500'}`}>
                                                <AlertDescription>
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="flex-1">
                                                            <Badge className={getSeverityColor(risk.severity)}>
                                                                {risk.type}
                                                            </Badge>
                                                            <p className="text-sm mt-2 text-gray-700">{risk.description}</p>
                                                            <p className="text-xs text-gray-600 mt-1">
                                                                <strong>Empfehlung:</strong> {risk.recommendation}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </AlertDescription>
                                            </Alert>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Action Items */}
                            {analysis.action_items?.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-blue-600" />
                                        Handlungsempfehlungen
                                    </h3>
                                    <ul className="space-y-1">
                                        {analysis.action_items.map((item, idx) => (
                                            <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                                                <span className="text-blue-600 mt-1">•</span>
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Compliance Issues */}
                            {analysis.compliance_issues?.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 text-orange-600" />
                                        Compliance-Probleme
                                    </h3>
                                    <ul className="space-y-1">
                                        {analysis.compliance_issues.map((issue, idx) => (
                                            <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                                                <span className="text-orange-600 mt-1">⚠</span>
                                                {issue}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <Button
                                onClick={() => setAnalysis(null)}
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