import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';

export function AIUsageChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChartData();
  }, []);

  async function loadChartData() {
    try {
      const thirtyDaysAgo = subDays(new Date(), 30);
      
      const logs = await base44.entities.AIUsageLog.filter({
        created_date: { $gte: thirtyDaysAgo.toISOString() }
      });

      // Gruppiere nach Tag
      const dailyStats = {};
      
      logs.forEach(log => {
        const day = format(new Date(log.created_date), 'yyyy-MM-dd');
        
        if (!dailyStats[day]) {
          dailyStats[day] = {
            date: day,
            cost: 0,
            costWithoutCache: 0,
            requests: 0,
          };
        }
        
        dailyStats[day].cost += log.cost_eur || 0;
        dailyStats[day].costWithoutCache += log.cost_without_cache_eur || 0;
        dailyStats[day].requests += 1;
      });

      // Sortiere und formatiere
      const chartData = Object.values(dailyStats)
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(item => ({
          date: format(new Date(item.date), 'dd.MM'),
          'Mit Cache': Math.round(item.cost * 100) / 100,
          'Ohne Cache': Math.round(item.costWithoutCache * 100) / 100,
          Anfragen: item.requests,
        }));

      setData(chartData);
    } catch (error) {
      console.error('Failed to load chart data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center py-4">Lade Chart-Daten...</div>;
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>📈 Nutzung der letzten 30 Tage</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">Noch keine Daten verfügbar</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>📈 Nutzung der letzten 30 Tage</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="Mit Cache"
              stroke="#10b981"
              strokeWidth={2}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="Ohne Cache"
              stroke="#ef4444"
              strokeWidth={2}
              strokeDasharray="5 5"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="Anfragen"
              stroke="#6366f1"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}