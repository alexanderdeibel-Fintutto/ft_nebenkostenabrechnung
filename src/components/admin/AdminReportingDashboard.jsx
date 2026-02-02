import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminReportingDashboard() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    byFeature: [],
    byUser: [],
    byModel: [],
    costTrend: []
  });

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports(start = null, end = null) {
    setLoading(true);
    try {
      const filter = {};
      if (start) filter.created_date = { $gte: start };
      if (end) filter.created_date = { ...filter.created_date, $lte: end };

      const logs = await base44.asServiceRole.entities.AIUsageLog.filter(filter);

      // Aggregation nach Feature
      const byFeature = {};
      const byUser = {};
      const byModel = {};

      logs?.forEach(log => {
        const feature = log.feature || 'unknown';
        const user = log.user_email || 'unknown';
        const model = log.model || 'unknown';

        byFeature[feature] = (byFeature[feature] || 0) + (log.cost_eur || 0);
        byUser[user] = (byUser[user] || 0) + (log.cost_eur || 0);
        byModel[model] = (byModel[model] || 0) + (log.cost_eur || 0);
      });

      const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

      setData({
        byFeature: Object.entries(byFeature)
          .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
          .sort((a, b) => b.value - a.value),
        byUser: Object.entries(byUser)
          .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 10),
        byModel: Object.entries(byModel)
          .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
          .sort((a, b) => b.value - a.value),
        costTrend: logs || []
      });
    } catch (error) {
      toast.error('Fehler beim Laden');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleExportCSV() {
    try {
      const logs = await base44.asServiceRole.entities.AIUsageLog.filter({});

      const csv = [
        ['Benutzer', 'Feature', 'Modell', 'Input Tokens', 'Output Tokens', 'Kosten (€)', 'Datum'].join(','),
        ...logs.map(l => [
          l.user_email,
          l.feature,
          l.model,
          l.input_tokens,
          l.output_tokens,
          l.cost_eur.toFixed(4),
          new Date(l.created_date).toLocaleDateString('de-DE')
        ].join(','))
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-usage-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      toast.success('Report exportiert');
    } catch (error) {
      toast.error('Fehler beim Export');
    }
  }

  if (loading) return <Card><CardContent className="p-6">Lädt...</CardContent></Card>;

  const totalCost = data.byFeature.reduce((sum, f) => sum + f.value, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">📊 Admin-Report</h1>
        <Button onClick={handleExportCSV}>
          <Download className="w-4 h-4 mr-2" /> CSV Export
        </Button>
      </div>

      {/* Date Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium">Von</label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium">Bis</label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={() => loadReports(startDate, endDate)}>Filter</Button>
              <Button variant="outline" onClick={() => { setStartDate(''); setEndDate(''); loadReports(); }}>Zurücksetzen</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-3xl font-bold">€{totalCost.toFixed(2)}</div>
            <div className="text-sm text-gray-600">Gesamtkosten</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-3xl font-bold">{data.byUser.length}</div>
            <div className="text-sm text-gray-600">Aktive Benutzer</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-3xl font-bold">{data.byModel.length}</div>
            <div className="text-sm text-gray-600">Modelle verwendet</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Kosten pro Feature</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={data.byFeature} dataKey="value" label>
                  {data.byFeature.map((_, i) => (
                    <Cell key={i} fill={['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'][i % 5]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top 10 Benutzer nach Kosten</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.byUser}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} interval={0} tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Table */}
      <Card>
        <CardHeader>
          <CardTitle>Modell-Übersicht</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {data.byModel.map((model, i) => (
              <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="font-medium">{model.name}</span>
                <Badge>€{model.value.toFixed(2)}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}