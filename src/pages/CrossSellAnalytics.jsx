import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  MousePointer, 
  Eye, 
  XCircle, 
  CheckCircle,
  DollarSign,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function CrossSellAnalytics() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.CrossSellEvent.list('-created_date', 500);
      setEvents(data);
      calculateStats(data);
    } catch (error) {
      console.error('Error loading events:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const calculateStats = (data) => {
    const total = data.length;
    const clicked = data.filter(e => e.clicked).length;
    const dismissed = data.filter(e => e.dismissed).length;
    const converted = data.filter(e => e.converted).length;
    const totalRevenue = data.reduce((sum, e) => sum + (e.conversion_value || 0), 0);

    // By type
    const byType = data.reduce((acc, e) => {
      const type = e.recommendation_type || 'unknown';
      if (!acc[type]) acc[type] = { total: 0, clicked: 0, converted: 0 };
      acc[type].total++;
      if (e.clicked) acc[type].clicked++;
      if (e.converted) acc[type].converted++;
      return acc;
    }, {});

    // By trigger
    const byTrigger = data.reduce((acc, e) => {
      const trigger = e.trigger_event || 'unknown';
      if (!acc[trigger]) acc[trigger] = { total: 0, clicked: 0, converted: 0 };
      acc[trigger].total++;
      if (e.clicked) acc[trigger].clicked++;
      if (e.converted) acc[trigger].converted++;
      return acc;
    }, {});

    // By target app
    const byApp = data.reduce((acc, e) => {
      const app = e.target_app || 'unknown';
      if (!acc[app]) acc[app] = { total: 0, clicked: 0, converted: 0, revenue: 0 };
      acc[app].total++;
      if (e.clicked) acc[app].clicked++;
      if (e.converted) {
        acc[app].converted++;
        acc[app].revenue += e.conversion_value || 0;
      }
      return acc;
    }, {});

    setStats({
      total,
      clicked,
      dismissed,
      converted,
      totalRevenue,
      ctr: total > 0 ? ((clicked / total) * 100).toFixed(1) : 0,
      conversionRate: total > 0 ? ((converted / total) * 100).toFixed(1) : 0,
      byType: Object.entries(byType).map(([name, data]) => ({
        name,
        ...data,
        ctr: data.total > 0 ? ((data.clicked / data.total) * 100).toFixed(1) : 0
      })),
      byTrigger: Object.entries(byTrigger).map(([name, data]) => ({
        name,
        ...data,
        ctr: data.total > 0 ? ((data.clicked / data.total) * 100).toFixed(1) : 0
      })),
      byApp: Object.entries(byApp).map(([name, data]) => ({
        name,
        ...data,
        ctr: data.total > 0 ? ((data.clicked / data.total) * 100).toFixed(1) : 0
      }))
    });
  };

  const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Cross-Sell Analytics</h1>
            <p className="text-gray-500 mt-1">Performance der Cross-Sell Engine</p>
          </div>
          <Button onClick={loadData} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Aktualisieren
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Eye className="w-8 h-8 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">{stats?.total || 0}</p>
                  <p className="text-xs text-gray-500">Impressions</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <MousePointer className="w-8 h-8 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">{stats?.clicked || 0}</p>
                  <p className="text-xs text-gray-500">Clicks</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-indigo-500" />
                <div>
                  <p className="text-2xl font-bold">{stats?.ctr || 0}%</p>
                  <p className="text-xs text-gray-500">CTR</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <XCircle className="w-8 h-8 text-orange-500" />
                <div>
                  <p className="text-2xl font-bold">{stats?.dismissed || 0}</p>
                  <p className="text-xs text-gray-500">Dismissed</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-emerald-500" />
                <div>
                  <p className="text-2xl font-bold">{stats?.converted || 0}</p>
                  <p className="text-xs text-gray-500">Conversions</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <DollarSign className="w-8 h-8 text-yellow-500" />
                <div>
                  <p className="text-2xl font-bold">€{(stats?.totalRevenue || 0).toFixed(0)}</p>
                  <p className="text-xs text-gray-500">Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* By Type */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Nach Empfehlungstyp</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={stats?.byType || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total" fill="#4F46E5" name="Impressions" />
                  <Bar dataKey="clicked" fill="#10B981" name="Clicks" />
                  <Bar dataKey="converted" fill="#F59E0B" name="Conversions" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* By Trigger */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Nach Trigger</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={stats?.byTrigger || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#8B5CF6" name="Impressions" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* By App */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Nach Ziel-App</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={stats?.byApp || []}
                    dataKey="total"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {(stats?.byApp || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* CTR by Type */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">CTR nach Typ</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(stats?.byType || []).map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="font-medium capitalize">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 text-sm">{item.total} Imp.</span>
                      <Badge variant={parseFloat(item.ctr) > 5 ? 'default' : 'secondary'}>
                        {item.ctr}% CTR
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Events */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Letzte Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-2">Datum</th>
                    <th className="text-left py-2 px-2">Typ</th>
                    <th className="text-left py-2 px-2">Trigger</th>
                    <th className="text-left py-2 px-2">Ziel</th>
                    <th className="text-left py-2 px-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {events.slice(0, 20).map(event => (
                    <tr key={event.id} className="border-b last:border-0">
                      <td className="py-2 px-2 text-gray-500">
                        {new Date(event.created_date).toLocaleDateString('de-DE', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="py-2 px-2">
                        <Badge variant="outline" className="capitalize">
                          {event.recommendation_type}
                        </Badge>
                      </td>
                      <td className="py-2 px-2 text-gray-600">{event.trigger_event}</td>
                      <td className="py-2 px-2">
                        <span className="font-medium">{event.target_app}</span>
                        {event.target_tier && (
                          <span className="text-gray-500 ml-1">({event.target_tier})</span>
                        )}
                      </td>
                      <td className="py-2 px-2">
                        {event.converted ? (
                          <Badge className="bg-green-100 text-green-800">Converted</Badge>
                        ) : event.clicked ? (
                          <Badge className="bg-blue-100 text-blue-800">Clicked</Badge>
                        ) : event.dismissed ? (
                          <Badge className="bg-orange-100 text-orange-800">Dismissed</Badge>
                        ) : (
                          <Badge variant="secondary">Shown</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}