import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { AlertCircle, TrendingUp, DollarSign, Users } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

const COLORS = ['#8b5cf6', '#f97316', '#06b6d4', '#10b981', '#f43f5e', '#eab308'];

export default function NKAnalyticsDashboard({ statementId }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [statementId]);

  const loadAnalytics = async () => {
    try {
      const result = await base44.functions.invoke('generateNKAnalytics', {
        statement_id: statementId
      });
      setAnalytics(result.data);
    } catch (err) {
      toast.error('Fehler beim Laden der Analysen');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-8">Lade Analysen...</div>;
  if (!analytics) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* KPI Cards */}
      <div className="lg:col-span-2 grid grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-purple-600">
              {analytics.total_units}
            </div>
            <div className="text-xs text-gray-600">Einheiten</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">
              {analytics.total_costs?.toFixed(0)} €
            </div>
            <div className="text-xs text-gray-600">Gesamtkosten</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">
              {(analytics.avg_per_unit || 0).toFixed(0)} €
            </div>
            <div className="text-xs text-gray-600">Ø pro Einheit</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-orange-600">
              {analytics.quality_score}%
            </div>
            <div className="text-xs text-gray-600">Qualität</div>
          </CardContent>
        </Card>
      </div>

      {/* Kostenverteilung */}
      {analytics.cost_distribution && (
        <Card>
          <CardHeader>
            <CardTitle>Kostenverteilung</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.cost_distribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${(value * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.cost_distribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${(value * 100).toFixed(1)}%`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Top Units nach Kosten */}
      {analytics.top_units && (
        <Card>
          <CardHeader>
            <CardTitle>Top Einheiten nach Kosten</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.top_units}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="unit_id" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total_costs" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Warnungen */}
      {analytics.anomalies && analytics.anomalies.length > 0 && (
        <Card className="lg:col-span-2 border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              Erkannte Anomalien ({analytics.anomalies.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analytics.anomalies.map((anomaly, idx) => (
                <div key={idx} className="text-sm p-2 bg-white rounded">
                  {anomaly.message}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}