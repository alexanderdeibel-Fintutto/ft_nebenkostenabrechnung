import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, FileText, BarChart3 } from 'lucide-react';

export default function AdvancedAnalyticsDashboard({ shares = [], logs = [] }) {
  const [timeRange, setTimeRange] = useState('30d');

  const analytics = useMemo(() => {
    const startDate = new Date();
    if (timeRange === '7d') startDate.setDate(startDate.getDate() - 7);
    else if (timeRange === '30d') startDate.setDate(startDate.getDate() - 30);
    else if (timeRange === '90d') startDate.setDate(startDate.getDate() - 90);

    const filteredLogs = logs.filter(l => new Date(l.access_timestamp) >= startDate);

    // Calculate KPIs
    const totalShares = shares.length;
    const activeShares = shares.filter(s => s.status === 'active').length;
    const totalAccesses = filteredLogs.length;
    const uniqueUsers = new Set(filteredLogs.map(l => l.user_email)).size;
    const downloadRate = totalAccesses > 0 
      ? (filteredLogs.filter(l => l.action === 'download').length / totalAccesses * 100).toFixed(1)
      : 0;

    // Engagement score
    const engagementScore = Math.min(100, Math.round(
      (totalAccesses / (activeShares * 10)) * 100
    ));

    // Daily trend
    const dailyData = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString('de-DE', { month: 'short', day: 'numeric' });
      dailyData[key] = { day: key, accesses: 0, downloads: 0 };
    }

    filteredLogs.forEach(log => {
      const d = new Date(log.access_timestamp);
      const key = d.toLocaleDateString('de-DE', { month: 'short', day: 'numeric' });
      if (key in dailyData) {
        dailyData[key].accesses++;
        if (log.action === 'download') dailyData[key].downloads++;
      }
    });

    // Top shared documents
    const docStats = {};
    shares.forEach(share => {
      if (!docStats[share.document_id]) {
        docStats[share.document_id] = {
          name: share.document_name,
          accesses: 0,
          downloads: 0,
          shares: 0
        };
      }
      docStats[share.document_id].shares++;
    });

    filteredLogs.forEach(log => {
      if (log.document_id in docStats) {
        docStats[log.document_id].accesses++;
        if (log.action === 'download') docStats[log.document_id].downloads++;
      }
    });

    const topDocs = Object.values(docStats)
      .sort((a, b) => b.accesses - a.accesses)
      .slice(0, 5);

    // Action breakdown
    const actionData = [
      { name: 'Views', value: filteredLogs.filter(l => l.action === 'view').length },
      { name: 'Downloads', value: filteredLogs.filter(l => l.action === 'download').length },
      { name: 'Shares', value: filteredLogs.filter(l => l.action === 'share').length }
    ].filter(d => d.value > 0);

    const colors = ['#8b5cf6', '#ec4899', '#f59e0b'];

    return {
      totalShares,
      activeShares,
      totalAccesses,
      uniqueUsers,
      downloadRate,
      engagementScore,
      dailyData: Object.values(dailyData),
      topDocs,
      actionData,
      colors
    };
  }, [shares, logs, timeRange]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Advanced Analytics</h2>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-2 py-1 border rounded text-xs"
        >
          <option value="7d">7 Tage</option>
          <option value="30d">30 Tage</option>
          <option value="90d">90 Tage</option>
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Freigaben</p>
                <p className="text-xl font-bold">{analytics.totalShares}</p>
              </div>
              <FileText className="h-4 w-4 text-purple-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Aktiv</p>
                <p className="text-xl font-bold">{analytics.activeShares}</p>
              </div>
              <TrendingUp className="h-4 w-4 text-green-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Zugriffe</p>
                <p className="text-xl font-bold">{analytics.totalAccesses}</p>
              </div>
              <BarChart3 className="h-4 w-4 text-blue-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Nutzer</p>
                <p className="text-xl font-bold">{analytics.uniqueUsers}</p>
              </div>
              <Users className="h-4 w-4 text-orange-600 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="trends">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trends" className="text-xs">Trends</TabsTrigger>
          <TabsTrigger value="breakdown" className="text-xs">Übersicht</TabsTrigger>
          <TabsTrigger value="top" className="text-xs">Top Dokumente</TabsTrigger>
        </TabsList>

        {/* Trends */}
        <TabsContent value="trends">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Zugriffe & Downloads</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={analytics.dailyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" style={{ fontSize: '0.75rem' }} />
                  <YAxis style={{ fontSize: '0.75rem' }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="accesses" stroke="#8b5cf6" name="Zugriffe" />
                  <Line type="monotone" dataKey="downloads" stroke="#ec4899" name="Downloads" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Breakdown */}
        <TabsContent value="breakdown" className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Card>
              <CardContent className="p-3">
                <p className="text-xs text-gray-600">Download-Rate</p>
                <p className="text-2xl font-bold">{analytics.downloadRate}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <p className="text-xs text-gray-600">Engagement Score</p>
                <div className="flex items-center gap-1 mt-1">
                  <p className="text-2xl font-bold">{analytics.engagementScore}</p>
                  <span className="text-xs text-gray-600">/100</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Aktionen</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={analytics.actionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    dataKey="value"
                    label
                  >
                    {analytics.colors.map((color, i) => (
                      <Cell key={`cell-${i}`} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Top Documents */}
        <TabsContent value="top">
          <div className="space-y-2">
            {analytics.topDocs.map((doc, i) => (
              <Card key={i}>
                <CardContent className="p-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{doc.name}</p>
                      <div className="flex gap-1 mt-1">
                        <Badge variant="outline" className="text-xs">
                          👁️ {doc.accesses}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          📥 {doc.downloads}
                        </Badge>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-purple-600 flex-shrink-0">
                      #{i + 1}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}