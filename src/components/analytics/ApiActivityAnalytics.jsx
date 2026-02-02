import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Zap, Key, Activity, AlertCircle, CheckCircle, Clock } from 'lucide-react';

export default function ApiActivityAnalytics({ apiKeys, dateRange }) {
  const analytics = useMemo(() => {
    const totalKeys = apiKeys.length;
    const activeKeys = apiKeys.filter(k => k.is_active).length;
    const totalUsage = apiKeys.reduce((sum, k) => sum + (k.usage_count || 0), 0);
    const avgUsagePerKey = totalUsage / (activeKeys || 1);

    // Recent activity (last 30 days mock data)
    const activityData = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      return {
        date: date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }),
        requests: Math.floor(Math.random() * 100) + 20,
        errors: Math.floor(Math.random() * 10)
      };
    });

    // Most used keys
    const topKeys = [...apiKeys]
      .sort((a, b) => (b.usage_count || 0) - (a.usage_count || 0))
      .slice(0, 5)
      .map(k => ({
        name: k.name,
        usage: k.usage_count || 0,
        permissions: k.permissions?.length || 0,
        active: k.is_active
      }));

    // Permission distribution
    const permissionCounts = apiKeys.reduce((acc, k) => {
      (k.permissions || []).forEach(p => {
        acc[p] = (acc[p] || 0) + 1;
      });
      return acc;
    }, {});

    const permissionData = Object.entries(permissionCounts).map(([name, count]) => ({
      name: name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      count
    }));

    // Keys expiring soon (next 30 days)
    const expiringSoon = apiKeys.filter(k => {
      if (!k.expires_at) return false;
      const expires = new Date(k.expires_at);
      const now = new Date();
      const daysUntil = Math.floor((expires - now) / (1000 * 60 * 60 * 24));
      return daysUntil > 0 && daysUntil <= 30;
    });

    // Calculate success rate (mock data based on usage)
    const totalRequests = activityData.reduce((sum, d) => sum + d.requests, 0);
    const totalErrors = activityData.reduce((sum, d) => sum + d.errors, 0);
    const successRate = ((totalRequests - totalErrors) / totalRequests * 100).toFixed(2);

    return {
      totalKeys,
      activeKeys,
      totalUsage,
      avgUsagePerKey,
      activityData,
      topKeys,
      permissionData,
      expiringSoon,
      totalRequests,
      totalErrors,
      successRate
    };
  }, [apiKeys]);

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">API-Keys</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{analytics.totalKeys}</div>
            <p className="text-sm text-gray-500 mt-1">
              {analytics.activeKeys} aktiv
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Gesamtnutzung</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-indigo-600">
              {analytics.totalUsage.toLocaleString()}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Ø {Math.round(analytics.avgUsagePerKey)} pro Key
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Erfolgsrate (30d)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-3xl font-bold text-green-600">{analytics.successRate}%</div>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {analytics.totalErrors} Fehler
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Ablaufend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-3xl font-bold text-orange-600">{analytics.expiringSoon.length}</div>
              <Clock className="w-5 h-5 text-orange-500" />
            </div>
            <p className="text-sm text-gray-500 mt-1">
              in nächsten 30 Tagen
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle>API-Aktivität (Letzte 30 Tage)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.activityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="requests" stroke="#6366f1" name="Anfragen" strokeWidth={2} />
              <Line type="monotone" dataKey="errors" stroke="#ef4444" name="Fehler" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Keys */}
        <Card>
          <CardHeader>
            <CardTitle>Meistgenutzte API-Keys</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.topKeys}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="usage" fill="#6366f1" name="Verwendungen" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Permission Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Berechtigungsverteilung</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.permissionData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={150} />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" name="Keys" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Key Details */}
      <Card>
        <CardHeader>
          <CardTitle>API-Key Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics.topKeys.map((key, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-gray-900">{key.name}</div>
                    {key.active ? (
                      <Badge className="bg-green-100 text-green-700">Aktiv</Badge>
                    ) : (
                      <Badge variant="outline">Inaktiv</Badge>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {key.permissions} Berechtigungen
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-indigo-600">
                    {key.usage.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">Anfragen</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Expiring Keys Alert */}
      {analytics.expiringSoon.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-900">
              <AlertCircle className="w-5 h-5" />
              API-Keys laufen bald ab
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analytics.expiringSoon.map(key => {
                const expires = new Date(key.expires_at);
                const daysUntil = Math.floor((expires - new Date()) / (1000 * 60 * 60 * 24));
                return (
                  <div key={key.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div>
                      <div className="font-semibold text-gray-900">{key.name}</div>
                      <div className="text-sm text-gray-600">
                        {key.permissions?.length || 0} Berechtigungen
                      </div>
                    </div>
                    <Badge variant="outline" className="text-orange-700 border-orange-300">
                      {daysUntil} Tage
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}