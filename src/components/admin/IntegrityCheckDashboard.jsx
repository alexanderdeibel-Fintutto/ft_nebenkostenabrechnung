import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, AlertCircle, Loader2, RefreshCw, Activity, Shield, Link2, Database } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function IntegrityCheckDashboard() {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const startIntegrityCheck = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await base44.functions.invoke('runIntegrityCheck');
            setReport(response.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'healthy':
                return 'bg-green-50 border-green-200';
            case 'issues_found':
                return 'bg-yellow-50 border-yellow-200';
            case 'error':
                return 'bg-red-50 border-red-200';
            default:
                return 'bg-gray-50 border-gray-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'healthy':
                return <CheckCircle2 className="w-5 h-5 text-green-600" />;
            case 'issues_found':
                return <AlertCircle className="w-5 h-5 text-yellow-600" />;
            case 'error':
                return <AlertCircle className="w-5 h-5 text-red-600" />;
            default:
                return <Activity className="w-5 h-5 text-gray-600" />;
        }
    };

    const getCheckBadgeColor = (passed) => {
        return passed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Integritätsprüfungs-Dashboard</h1>
                <p className="text-gray-600 mt-2">Vollständige System-Diagnose: Auth, Entities, Dependencies & Datenintegrität</p>
            </div>

            {/* Start Button */}
            <Card>
                <CardContent className="pt-6">
                    <Button
                        onClick={startIntegrityCheck}
                        disabled={loading}
                        size="lg"
                        className="w-full"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                Integritätsprüfung läuft...
                            </>
                        ) : (
                            <>
                                <RefreshCw className="w-5 h-5 mr-2" />
                                Integritätsprüfung starten
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            {error && (
                <Alert className="border-red-200 bg-red-50">
                    <AlertDescription className="text-red-700">
                        {error}
                    </AlertDescription>
                </Alert>
            )}

            {report && (
                <div className="space-y-6">
                    {/* Overall Status */}
                    <Card className={`border-2 ${getStatusColor(report.overallStatus)}`}>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    {getStatusIcon(report.overallStatus)}
                                    Gesamtstatus
                                </CardTitle>
                                <div className="text-right">
                                    <p className="text-xs text-gray-600">Geprüft am:</p>
                                    <p className="text-sm font-mono">{new Date(report.timestamp).toLocaleString('de-DE')}</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-lg font-semibold">
                                    {report.overallStatus === 'healthy' ? '✓ System Healthy' : '⚠ Issues Found'}
                                </span>
                                <Badge className={report.overallStatus === 'healthy' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                                    {report.overallStatus}
                                </Badge>
                            </div>
                            <p className="text-sm text-gray-600">
                                Dauer: {(report.durationMs / 1000).toFixed(2)}s | Geprüft von: {report.executedBy}
                            </p>
                        </CardContent>
                    </Card>

                    {/* Auth Check */}
                    {report.results.auth && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Shield className="w-5 h-5" />
                                    Authentifizierung
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {report.results.auth.checks.map((check, idx) => (
                                    <div key={idx} className="flex items-start justify-between p-2 bg-gray-50 rounded">
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">{check.name}</p>
                                            <p className="text-sm text-gray-600">{check.message}</p>
                                        </div>
                                        <Badge className={getCheckBadgeColor(check.passed)}>
                                            {check.passed ? 'OK' : 'FAILED'}
                                        </Badge>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}

                    {/* Entities Check */}
                    {report.results.entities && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Database className="w-5 h-5" />
                                    Entities & Tabellen
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <p className="text-sm font-semibold text-gray-700">{report.results.entities.summary}</p>
                                <div className="grid grid-cols-2 gap-2">
                                    {report.results.entities.checks.map((check, idx) => (
                                        <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                                            {check.passed ? (
                                                <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                                            ) : (
                                                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                                            )}
                                            <div>
                                                <p className="text-xs font-medium text-gray-900">{check.name}</p>
                                                <p className="text-xs text-gray-600">{check.message}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Dependencies Check */}
                    {report.results.dependencies && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Link2 className="w-5 h-5" />
                                    Abhängigkeiten
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <p className="text-sm font-semibold text-gray-700">{report.results.dependencies.summary}</p>
                                {report.results.dependencies.checks.map((check, idx) => (
                                    <div key={idx} className="flex items-start justify-between p-2 bg-gray-50 rounded">
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">{check.name}</p>
                                            <p className="text-sm text-gray-600">{check.message}</p>
                                        </div>
                                        <Badge className={getCheckBadgeColor(check.passed)}>
                                            {check.passed ? 'OK' : 'FAILED'}
                                        </Badge>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}

                    {/* Data Integrity Check */}
                    {report.results.dataIntegrity && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="w-5 h-5" />
                                    Datenintegrität
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-semibold text-gray-700">{report.results.dataIntegrity.summary}</p>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-green-600">
                                            {report.results.dataIntegrity.integrityScore}%
                                        </p>
                                        <p className="text-xs text-gray-600">Integrität</p>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    {report.results.dataIntegrity.checks.map((check, idx) => (
                                        <div key={idx} className="flex items-start justify-between p-2 bg-gray-50 rounded">
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900">{check.name}</p>
                                                <p className="text-sm text-gray-600">{check.message}</p>
                                            </div>
                                            <Badge className={getCheckBadgeColor(check.passed)}>
                                                {check.passed ? 'OK' : 'ISSUE'}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                        <Button onClick={startIntegrityCheck} variant="outline" className="flex-1">
                            Neu prüfen
                        </Button>
                        <Button
                            onClick={() => setReport(null)}
                            variant="ghost"
                            className="flex-1"
                        >
                            Bericht löschen
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}