import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Filter } from 'lucide-react';
import DetailedAnalytics from '@/components/reporting/DetailedAnalytics';
import BatchOperations from '@/components/nk-wizard/BatchOperations';

export default function Reports() {
  const [statements] = useState([
    {
      id: 1,
      property_id: 'Musterstraße 1',
      period_start: '01.01.2026',
      period_end: '31.12.2026',
      total_costs: 45000,
      status: 'sent'
    },
    {
      id: 2,
      property_id: 'Musterstraße 1',
      period_start: '01.01.2025',
      period_end: '31.12.2025',
      total_costs: 42000,
      status: 'sent'
    }
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-purple-600" />
            Reports & Analytics
          </h1>
          <p className="text-gray-600 mt-1">Analysiere deine Abrechnungsdaten und führe Batch-Operationen durch</p>
        </div>

        <Tabs defaultValue="analytics" className="w-full">
          <TabsList>
            <TabsTrigger value="analytics">📊 Analytics</TabsTrigger>
            <TabsTrigger value="batch">📦 Batch Operationen</TabsTrigger>
          </TabsList>

          <TabsContent value="analytics">
            <DetailedAnalytics statements={statements} />
          </TabsContent>

          <TabsContent value="batch">
            <BatchOperations statements={statements} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}