import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, Eye, Calendar } from 'lucide-react';
import { format, subDays } from 'date-fns';

export default function ShareUsageTracker({ shares = [], accessLogs = [] }) {
  const [selectedShare, setSelectedShare] = useState(null);

  const shareUsage = useMemo(() => {
    return shares.map(share => {
      const logs = accessLogs.filter(l => l.share_id === share.id);
      const downloads = logs.filter(l => l.action === 'download').length;
      const views = logs.filter(l => l.action === 'view').length;
      const lastAccess = logs.length > 0
        ? new Date(Math.max(...logs.map(l => new Date(l.access_timestamp).getTime())))
        : null;

      return {
        ...share,
        downloads,
        views,
        totalAccesses: logs.length,
        lastAccess,
        accessRate: logs.length > 0 ? (downloads / logs.length * 100).toFixed(0) : 0
      };
    });
  }, [shares, accessLogs]);

  const topUsedShares = shareUsage
    .sort((a, b) => b.totalAccesses - a.totalAccesses)
    .slice(0, 5);

  const usageByDay = useMemo(() => {
    const last7Days = {};
    for (let i = 6; i >= 0; i--) {
      const date = format(subDays(new Date(), i), 'MMM d');
      last7Days[date] = 0;
    }

    accessLogs.forEach(log => {
      const date = format(new Date(log.access_timestamp), 'MMM d');
      if (date in last7Days) {
        last7Days[date]++;
      }
    });

    return Object.entries(last7Days).map(([day, count]) => ({ day, count }));
  }, [accessLogs]);

  const selected = selectedShare
    ? shareUsage.find(s => s.id === selectedShare)
    : null;

  return (
    <div className="space-y-4">
      {/* KPI Overview */}
      <div className="grid grid-cols-3 gap-2">
        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-gray-600">Gesamt Zugriffe</p>
            <p className="text-xl font-bold">
              {shareUsage.reduce((sum, s) => sum + s.totalAccesses, 0)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-gray-600">Downloads</p>
            <p className="text-xl font-bold">
              {shareUsage.reduce((sum, s) => sum + s.downloads, 0)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-gray-600">Aktive Shares</p>
            <p className="text-xl font-bold">
              {shareUsage.filter(s => s.status === 'active').length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="trend" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="trend">Trend</TabsTrigger>
          <TabsTrigger value="topshares">Top Shares</TabsTrigger>
        </TabsList>

        {/* Usage Trend */}
        <TabsContent value="trend">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Zugriffe (7 Tage)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={usageByDay}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Top Shares */}
        <TabsContent value="topshares">
          <div className="space-y-2">
            {topUsedShares.map(share => (
              <Card
                key={share.id}
                className={`cursor-pointer transition ${
                  selectedShare === share.id ? 'border-purple-400 bg-purple-50' : 'hover:bg-gray-50'
                }`}
                onClick={() => setSelectedShare(selectedShare === share.id ? null : share.id)}
              >
                <CardContent className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{share.target_email}</p>
                      <p className="text-xs text-gray-600 truncate">{share.document_name}</p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <div className="flex items-center gap-1 justify-end">
                        <Eye className="h-3 w-3 text-blue-600" />
                        <span className="text-xs font-medium">{share.views}</span>
                      </div>
                      <div className="flex items-center gap-1 justify-end">
                        <Download className="h-3 w-3 text-green-600" />
                        <span className="text-xs font-medium">{share.downloads}</span>
                      </div>
                    </div>
                  </div>

                  {selected?.id === share.id && (
                    <div className="mt-2 pt-2 border-t space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Letzter Zugriff:</span>
                        <span className="font-medium">
                          {share.lastAccess
                            ? format(share.lastAccess, 'd.M.yy HH:mm')
                            : 'Nie'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Download-Rate:</span>
                        <Badge variant="outline" className="text-xs">
                          {share.accessRate}%
                        </Badge>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Detailed View */}
      {selected && (
        <Card className="border-purple-200 bg-purple-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span>Empfänger:</span>
              <span className="font-medium">{selected.target_email}</span>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <Badge variant="outline">{selected.status}</Badge>
            </div>
            <div className="flex justify-between">
              <span>Geteilt am:</span>
              <span className="font-medium">
                {format(new Date(selected.created_date), 'd. MMM yyyy')}
              </span>
            </div>
            {selected.expires_at && (
              <div className="flex justify-between">
                <span>Läuft ab:</span>
                <span className="font-medium">
                  {format(new Date(selected.expires_at), 'd. MMM yyyy')}
                </span>
              </div>
            )}
            <div className="pt-2 border-t flex gap-1 flex-wrap">
              <Badge className="text-xs"><Eye className="h-2 w-2 mr-1" />{selected.views} Views</Badge>
              <Badge variant="secondary" className="text-xs"><Download className="h-2 w-2 mr-1" />{selected.downloads} Downloads</Badge>
              <Badge variant="outline" className="text-xs">{selected.totalAccesses} Zugriffe</Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}