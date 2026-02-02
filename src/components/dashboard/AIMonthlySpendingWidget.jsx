import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

export default function AIMonthlySpendingWidget() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const now = new Date();
      const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);

      const logs = await base44.entities.AIUsageLog.filter({
        created_date: { $gte: sixMonthsAgo.toISOString() }
      });

      // Gruppiere nach Monat
      const byMonth = {};
      logs?.forEach(log => {
        const date = new Date(log.created_date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!byMonth[monthKey]) {
          byMonth[monthKey] = { month: monthKey, cost: 0, requests: 0 };
        }
        byMonth[monthKey].cost += log.cost_eur || 0;
        byMonth[monthKey].requests++;
      });

      const chartData = Object.values(byMonth)
        .sort((a, b) => a.month.localeCompare(b.month))
        .map(m => ({
          monat: new Date(m.month + '-01').toLocaleDateString('de-DE', { month: 'short', year: '2-digit' }),
          'Kosten (€)': Math.round(m.cost * 100) / 100,
          Anfragen: m.requests
        }));

      setData(chartData);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Card><CardContent className="p-6">Lädt...</CardContent></Card>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-purple-600" />
          Monatliche AI-Ausgaben
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="monat" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="Kosten (€)" stroke="#8b5cf6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}