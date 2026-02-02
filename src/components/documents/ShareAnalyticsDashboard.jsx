import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import { TrendingUp, Users, FileText, Eye } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const COLORS = ['#8b5cf6', '#ec4899', '#f97316', '#06b6d4', '#10b981'];

export default function ShareAnalyticsDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    loadAnalytics();
  }, [period]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('generateShareAnalytics', {
        groupBy: period
      });
      setMetrics(response.data?.metrics);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Lade Analytics...</div>;
  }

  if (!metrics) {
    return <div className="text-center py-8 text-gray-500">Keine Daten verfügbar</div>;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center gap-2">
        <h3 className="font-semibold">Share Analytics</h3>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="px-3 py-1 border rounded text-xs"
        >
          <option value="day">Tag</option>
          <option value="week">Woche</option>
          <option value="month">Monat</option>
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-xs text-gray-600">Freigaben</p>
                <p className="text-xl font-bold">{metrics.totalShares}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-xs text-gray-600">Zugriffe</p>
                <p className="text-xl font-bold">{metrics.totalAccesses}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-xs text-gray-600">Nutzer</p>
                <p className="text-xl font-bold">{metrics.uniqueAccessors}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-orange-600" />
              <div>
                <p className="text-xs text-gray-600">Erfolgsquote</p>
                <p className="text-xl font-bold">
                  {(metrics.successRate * 100).toFixed(0)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Distribution */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Freigabe Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">Aktiv</span>
              <Badge variant="default">{metrics.activeShares}</Badge>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">Ausstehend</span>
              <Badge variant="secondary">{metrics.pendingShares}</Badge>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">Abgelaufen</span>
              <Badge variant="outline">{metrics.expiredShares}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="trend" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="trend">Trend</TabsTrigger>
          <TabsTrigger value="actions">Aktionen</TabsTrigger>
        </TabsList>

        {/* Access Trend */}
        <TabsContent value="trend">
          <Card>
            <CardContent className="p-3">
              {metrics.accessTrend && metrics.accessTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={metrics.accessTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-sm text-gray-500 py-8">Keine Daten</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Actions Breakdown */}
        <TabsContent value="actions">
          <Card>
            <CardContent className="p-3">
              {metrics.accessByAction && Object.keys(metrics.accessByAction).length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={Object.entries(metrics.accessByAction).map(([action, count]) => ({
                          name: action,
                          value: count
                        }))}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={70}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {COLORS.map((color, idx) => (
                          <Cell key={idx} fill={color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="mt-3 space-y-1">
                    {Object.entries(metrics.accessByAction).map(([action, count]) => (
                      <div key={action} className="flex justify-between text-xs">
                        <span>{action}</span>
                        <Badge variant="outline">{count}</Badge>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-center text-sm text-gray-500 py-8">Keine Daten</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Top Items */}
      {metrics.mostSharedDocument && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Top Dokumente</CardTitle>
          </CardHeader>
          <CardContent className="text-xs space-y-1">
            <div className="flex justify-between p-2 bg-gray-50 rounded">
              <span>{metrics.mostSharedDocument}</span>
              <Badge>Meistgeteilt</Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}