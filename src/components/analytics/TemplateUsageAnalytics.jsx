import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FileText, TrendingUp, Users, Star } from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

export default function TemplateUsageAnalytics({ templates, scenarios, dateRange }) {
  const analytics = useMemo(() => {
    const totalTemplates = templates.length;
    const publicTemplates = templates.filter(t => t.is_public).length;
    const totalUsage = templates.reduce((sum, t) => sum + (t.usage_count || 0), 0);
    const avgUsage = totalUsage / totalTemplates;

    // Top templates by usage
    const topTemplates = [...templates]
      .sort((a, b) => (b.usage_count || 0) - (a.usage_count || 0))
      .slice(0, 10)
      .map(t => ({
        name: t.name,
        usage: t.usage_count || 0,
        category: t.category || 'custom'
      }));

    // Category distribution
    const byCategory = templates.reduce((acc, t) => {
      const cat = t.category || 'custom';
      if (!acc[cat]) acc[cat] = { count: 0, usage: 0 };
      acc[cat].count++;
      acc[cat].usage += t.usage_count || 0;
      return acc;
    }, {});

    const categoryData = Object.entries(byCategory).map(([name, data]) => ({
      name: name === 'custom' ? 'Benutzerdefiniert' : name.charAt(0).toUpperCase() + name.slice(1),
      count: data.count,
      usage: data.usage
    }));

    // Usage trend over time
    const templatesByMonth = templates.reduce((acc, t) => {
      const date = new Date(t.created_date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!acc[key]) acc[key] = { created: 0, month: key };
      acc[key].created++;
      return acc;
    }, {});

    const trendData = Object.values(templatesByMonth)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map(({ month, created }) => ({
        month: new Date(month + '-01').toLocaleDateString('de-DE', { month: 'short', year: '2-digit' }),
        created
      }));

    // Shared templates stats
    const sharedTemplates = templates.filter(t => t.shared_with && t.shared_with.length > 0);
    const avgSharedWith = sharedTemplates.reduce((sum, t) => sum + t.shared_with.length, 0) / (sharedTemplates.length || 1);

    // Templates with checklists/comments
    const withChecklists = templates.filter(t => t.checklist && t.checklist.length > 0).length;
    const withComments = templates.filter(t => t.comments && t.comments.length > 0).length;

    return {
      totalTemplates,
      publicTemplates,
      totalUsage,
      avgUsage,
      topTemplates,
      categoryData,
      trendData,
      sharedTemplates: sharedTemplates.length,
      avgSharedWith,
      withChecklists,
      withComments
    };
  }, [templates]);

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Vorlagen gesamt</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{analytics.totalTemplates}</div>
            <p className="text-sm text-gray-500 mt-1">
              {analytics.publicTemplates} öffentlich
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Gesamtnutzung</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-indigo-600">{analytics.totalUsage}</div>
            <p className="text-sm text-gray-500 mt-1">
              Ø {analytics.avgUsage.toFixed(1)} pro Vorlage
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Geteilte Vorlagen</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">{analytics.sharedTemplates}</div>
            <p className="text-sm text-gray-500 mt-1">
              Ø {analytics.avgSharedWith.toFixed(1)} Empfänger
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Mit Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div>
                <div className="text-2xl font-bold text-green-600">{analytics.withChecklists}</div>
                <p className="text-xs text-gray-500">Checklisten</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">{analytics.withComments}</div>
                <p className="text-xs text-gray-500">Kommentare</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Verteilung nach Kategorie</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, count }) => `${name}: ${count}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {analytics.categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Creation Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Erstellte Vorlagen über Zeit</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="created" stroke="#6366f1" name="Erstellt" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Templates */}
      <Card>
        <CardHeader>
          <CardTitle>Top 10 meistgenutzte Vorlagen</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={analytics.topTemplates} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={150} />
              <Tooltip />
              <Bar dataKey="usage" fill="#6366f1" name="Verwendungen" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Category Usage Details */}
      <Card>
        <CardHeader>
          <CardTitle>Nutzung nach Kategorie</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics.categoryData.map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="font-semibold text-gray-900">{cat.name}</div>
                  <div className="text-sm text-gray-600">{cat.count} Vorlagen</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-indigo-600">{cat.usage}</div>
                  <div className="text-sm text-gray-500">Verwendungen</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}