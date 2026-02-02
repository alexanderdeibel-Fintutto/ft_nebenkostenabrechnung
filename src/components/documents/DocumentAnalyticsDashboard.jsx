import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  Eye, Download, Share2, Users, TrendingUp, Loader
} from 'lucide-react';

export default function DocumentAnalyticsDashboard({ documentId = null }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    loadAnalytics();
  }, [documentId, period]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('aggregateDocumentAnalytics', {
        documentId,
        period,
        includeComparison: true
      });

      setAnalytics(response.data.analytics);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader className="h-6 w-6 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <Card>
        <CardContent className="p-4 text-center text-sm text-gray-600">
          Keine Daten verfügbar
        </CardContent>
      </Card>
    );
  }

  const { current, trends, topDocuments, engagementScore } = analytics;

  const metricCards = [
    { label: 'Aufrufe', value: current.total_views, icon: Eye, trend: trends.views_trend },
    { label: 'Downloads', value: current.total_downloads, icon: Download, trend: trends.downloads_trend },
    { label: 'Freigaben', value: current.total_shares, icon: Share2 },
    { label: 'Beteiligung', value: engagementScore.toFixed(0), icon: Users, suffix: '%' }
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold">Dokument Analytics</h2>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="text-xs h-8 px-2 rounded border"
        >
          <option value="day">Heute</option>
          <option value="week">Diese Woche</option>
          <option value="month">Diesen Monat</option>
          <option value="year">Dieses Jahr</option>
        </select>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {metricCards.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label}>
              <CardContent className="p-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">{metric.label}</p>
                    <p className="text-xl font-bold">
                      {metric.value.toLocaleString()}{metric.suffix || ''}
                    </p>
                    {metric.trend !== undefined && (
                      <p className={`text-xs mt-1 ${metric.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {metric.trend > 0 ? '+' : ''}{metric.trend.toFixed(1)}%
                      </p>
                    )}
                  </div>
                  <Icon className="h-6 w-6 text-purple-600 opacity-50" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Top Documents */}
      {topDocuments && topDocuments.length > 0 && (
        <Card>
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-sm">Top Dokumente</CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topDocuments.slice(0, 5)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="document_id" fontSize={10} />
                <YAxis fontSize={10} />
                <Tooltip />
                <Bar dataKey="views" fill="#a855f7" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Engagement Trend */}
      {analytics.current && (
        <Card>
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Engagement-Trend
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-600">
                {engagementScore.toFixed(0)}
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {engagementScore > 70 ? '🚀 Sehr gut' : engagementScore > 40 ? '📈 Gut' : '⚠️ Niedrig'}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Ø Session: {current.avg_session_duration.toFixed(0)} Min.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}