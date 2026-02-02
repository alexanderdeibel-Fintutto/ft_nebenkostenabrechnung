import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { BarChart3, TrendingUp, Calendar, Download } from 'lucide-react';
import OperatingCostReportingOverview from '../components/reporting/OperatingCostReportingOverview';
import CostDetailedAnalysis from '../components/reporting/CostDetailedAnalysis';
import { supabase } from '@/components/services/supabaseClient';

export default function OperatingCostReporting() {
  const [activeTab, setActiveTab] = useState('overview');

  const { data: statements = [], isLoading } = useQuery({
    queryKey: ['operating-cost-statements'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('operating_cost_statements')
        .select('*')
        .order('period_start', { ascending: false });
      
      if (error) {
        console.error('Error loading statements:', error);
        return [];
      }
      return data || [];
    }
  });

  const handleExportReport = async () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      totalStatements: statements.length,
      totalCosts: statements.reduce((sum, s) => sum + (s.total_costs || 0), 0),
      statements: statements.map(s => ({
        year: s.accounting_year,
        period: `${s.period_start} - ${s.period_end}`,
        costs: s.total_costs,
        prepayments: s.total_prepayments,
        result: s.total_result,
        status: s.status
      }))
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nk-reporting-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Lädt Abrechnungsdaten...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-purple-600" />
              Nebenkostenabrechnung - Reporting
            </h1>
            <p className="text-gray-600 mt-2">Analyse und Statistiken deiner Abrechnungen</p>
          </div>
          <Button onClick={handleExportReport} variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Report exportieren
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview" className="gap-2">
              <TrendingUp className="w-4 h-4" />
              Übersicht
            </TabsTrigger>
            <TabsTrigger value="analysis" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              Detaillierte Analyse
            </TabsTrigger>
            <TabsTrigger value="timeline" className="gap-2">
              <Calendar className="w-4 h-4" />
              Zeitliche Trends
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {statements.length > 0 ? (
              <OperatingCostReportingOverview statements={statements} />
            ) : (
              <Card>
                <CardContent className="pt-12 pb-12">
                  <p className="text-center text-gray-500">Noch keine Abrechnungen vorhanden</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="analysis">
            {statements.length > 0 ? (
              <CostDetailedAnalysis statements={statements} />
            ) : (
              <Card>
                <CardContent className="pt-12 pb-12">
                  <p className="text-center text-gray-500">Noch keine Abrechnungen vorhanden</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="timeline">
            <Card>
              <CardHeader>
                <CardTitle>Zeitliche Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {statements.length > 0 ? (
                    statements
                      .sort((a, b) => new Date(b.period_start) - new Date(a.period_start))
                      .slice(0, 10)
                      .map(statement => (
                        <div
                          key={statement.id}
                          className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border"
                        >
                          <div>
                            <p className="font-semibold">{statement.accounting_year}</p>
                            <p className="text-sm text-gray-600">
                              {statement.period_start} - {statement.period_end}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{(statement.total_costs / 1000).toFixed(1)}k €</p>
                            <p className={`text-sm ${statement.total_result >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                              {statement.total_result >= 0 ? '+' : ''}{(statement.total_result / 1000).toFixed(1)}k €
                            </p>
                          </div>
                        </div>
                      ))
                  ) : (
                    <p className="text-center text-gray-500 py-8">Keine Daten verfügbar</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}