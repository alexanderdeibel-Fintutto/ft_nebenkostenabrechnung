import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { Eye, Download, Edit, Share2, X, Mail, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const ACTION_ICONS = {
  view: <Eye className="h-4 w-4" />,
  download: <Download className="h-4 w-4" />,
  edit: <Edit className="h-4 w-4" />,
  share: <Share2 className="h-4 w-4" />,
  revoke: <X className="h-4 w-4" />,
  extend: <AlertCircle className="h-4 w-4" />,
  email_opened: <Mail className="h-4 w-4" />
};

const ACTION_LABELS = {
  view: 'Angesehen',
  download: 'Heruntergeladen',
  edit: 'Bearbeitet',
  share: 'Geteilt',
  revoke: 'Widerrufen',
  extend: 'Verlängert',
  email_opened: 'Email geöffnet'
};

const COLORS = ['#8b5cf6', '#ec4899', '#f97316', '#06b6d4', '#10b981'];

export default function AccessAuditLogViewer({ shareId, logs = [] }) {
  const [filteredLogs, setFilteredLogs] = useState(logs);
  const [actionFilter, setActionFilter] = useState('all');
  const [stats, setStats] = useState({});

  useEffect(() => {
    // Calculate statistics
    const stats = {
      totalAccesses: logs.length,
      successRate: logs.filter(l => l.status === 'success').length / (logs.length || 1),
      uniqueUsers: new Set(logs.map(l => l.user_email)).size,
      failedAttempts: logs.filter(l => l.status === 'failed').length
    };

    setStats(stats);

    // Filter logs
    let filtered = logs;
    if (actionFilter !== 'all') {
      filtered = logs.filter(l => l.action === actionFilter);
    }
    setFilteredLogs(filtered);
  }, [logs, actionFilter]);

  // Activity chart data
  const activityByDay = {};
  logs.forEach(log => {
    const day = format(new Date(log.access_timestamp), 'MMM d', { locale: de });
    activityByDay[day] = (activityByDay[day] || 0) + 1;
  });
  const activityData = Object.entries(activityByDay).map(([day, count]) => ({ day, count }));

  // Action breakdown
  const actionBreakdown = {};
  logs.forEach(log => {
    actionBreakdown[log.action] = (actionBreakdown[log.action] || 0) + 1;
  });
  const actionData = Object.entries(actionBreakdown).map(([action, value]) => ({
    name: ACTION_LABELS[action] || action,
    value
  }));

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-gray-600">Zugriffe</p>
            <p className="text-xl font-bold">{stats.totalAccesses}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-gray-600">Erfolgsrate</p>
            <p className="text-xl font-bold">
              {(stats.successRate * 100).toFixed(0)}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-gray-600">Nutzer</p>
            <p className="text-xl font-bold">{stats.uniqueUsers}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-gray-600">Fehler</p>
            <p className="text-xl font-bold text-red-600">{stats.failedAttempts}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="timeline" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        {/* Timeline */}
        <TabsContent value="timeline" className="space-y-3">
          <div className="space-y-2">
            {filteredLogs.slice(0, 10).map((log) => (
              <Card key={log.id}>
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className="text-purple-600 mt-0.5">
                      {ACTION_ICONS[log.action] || '•'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">
                          {ACTION_LABELS[log.action]}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {log.user_email}
                        </Badge>
                        {log.status !== 'success' && (
                          <Badge variant="destructive" className="text-xs">
                            {log.status}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {format(new Date(log.access_timestamp), 'd. MMM yyyy HH:mm', {
                          locale: de
                        })}
                        {log.device_type && ` • ${log.device_type}`}
                        {log.location && ` • ${log.location}`}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Aktivität nach Tage</CardTitle>
            </CardHeader>
            <CardContent>
              {activityData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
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
                <p className="text-sm text-gray-500 text-center py-8">Keine Daten</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Aktionen</CardTitle>
            </CardHeader>
            <CardContent>
              {actionData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={actionData}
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
              ) : (
                <p className="text-sm text-gray-500 text-center py-8">Keine Daten</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Details */}
        <TabsContent value="details" className="space-y-3">
          <div className="flex gap-2 mb-3 flex-wrap">
            <button
              onClick={() => setActionFilter('all')}
              className={`px-3 py-1 rounded text-xs ${
                actionFilter === 'all'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              Alle
            </button>
            {Object.entries(ACTION_LABELS).map(([action, label]) => (
              <button
                key={action}
                onClick={() => setActionFilter(action)}
                className={`px-3 py-1 rounded text-xs flex items-center gap-1 ${
                  actionFilter === action
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {ACTION_ICONS[action]}
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredLogs.map((log) => (
              <Card key={log.id}>
                <CardContent className="p-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="font-medium">{log.user_email}</span>
                      <span className="text-gray-500">
                        {format(new Date(log.access_timestamp), 'd.M.yy HH:mm')}
                      </span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {log.device_type && (
                        <Badge variant="outline" className="text-xs">
                          {log.device_type}
                        </Badge>
                      )}
                      {log.ip_address && (
                        <Badge variant="outline" className="text-xs">
                          {log.ip_address}
                        </Badge>
                      )}
                      {log.duration_seconds && (
                        <Badge variant="outline" className="text-xs">
                          {Math.floor(log.duration_seconds / 60)}m
                        </Badge>
                      )}
                    </div>
                    {log.failure_reason && (
                      <p className="text-red-600 font-medium">{log.failure_reason}</p>
                    )}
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