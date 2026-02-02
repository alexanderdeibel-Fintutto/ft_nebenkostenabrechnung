import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar, Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AIUsageReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports(start = null, end = null) {
    setLoading(true);
    try {
      const filter = {};
      if (start) filter.created_date = { $gte: start };
      if (end) filter.created_date = { ...filter.created_date, $lte: end };

      const logs = await base44.entities.AIUsageLog.filter(filter);

      const byFeature = {};
      logs?.forEach(log => {
        const feature = log.feature || 'unknown';
        if (!byFeature[feature]) {
          byFeature[feature] = {
            feature,
            totalCost: 0,
            totalRequests: 0,
            avgCostPerRequest: 0,
            lastUsed: log.created_date
          };
        }
        byFeature[feature].totalCost += log.cost_eur || 0;
        byFeature[feature].totalRequests++;
        
        if (new Date(log.created_date) > new Date(byFeature[feature].lastUsed)) {
          byFeature[feature].lastUsed = log.created_date;
        }
      });

      const reportsData = Object.values(byFeature).map(f => ({
        ...f,
        avgCostPerRequest: f.totalCost / f.totalRequests
      })).sort((a, b) => b.totalCost - a.totalCost);

      setReports(reportsData);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleFilter() {
    loadReports(startDate || null, endDate || null);
  }

  function handleReset() {
    setStartDate('');
    setEndDate('');
    loadReports();
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">📊 AI-Nutzungsberichte</h1>
        <p className="text-gray-600">Detaillierte Analyse der AI-Feature-Nutzung</p>
      </div>

      {/* Filter */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Zeitraum filtern
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Von</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Bis</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <Button onClick={handleFilter}>Filtern</Button>
            <Button onClick={handleReset} variant="outline">Zurücksetzen</Button>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card>
        <CardHeader>
          <CardTitle>Feature-Statistiken</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Lädt...</div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Keine Daten gefunden</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b">
                  <tr>
                    <th className="text-left py-3 px-4">Feature</th>
                    <th className="text-right py-3 px-4">Gesamt-Anfragen</th>
                    <th className="text-right py-3 px-4">Gesamt-Kosten</th>
                    <th className="text-right py-3 px-4">Ø Kosten/Anfrage</th>
                    <th className="text-right py-3 px-4">Letzte Nutzung</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <Badge className="capitalize">{report.feature}</Badge>
                      </td>
                      <td className="text-right py-3 px-4 font-medium">
                        {report.totalRequests}
                      </td>
                      <td className="text-right py-3 px-4 font-medium">
                        €{report.totalCost.toFixed(2)}
                      </td>
                      <td className="text-right py-3 px-4">
                        €{report.avgCostPerRequest.toFixed(4)}
                      </td>
                      <td className="text-right py-3 px-4 text-sm text-gray-600">
                        {new Date(report.lastUsed).toLocaleDateString('de-DE')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}