import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { 
  FileText, 
  Users, 
  AlertCircle, 
  Activity,
  TrendingUp,
  TrendingDown,
  Loader
} from 'lucide-react';

export default function SystemMetricsDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
    const interval = setInterval(loadMetrics, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const loadMetrics = async () => {
    try {
      const response = await base44.functions.invoke('getSystemMetrics', {
        period: 'day',
        metric_types: ['documents', 'users', 'errors', 'activity']
      });
      setMetrics(response.data.metrics);
    } catch (error) {
      console.error('Failed to load metrics:', error);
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

  const metricCards = [
    {
      title: 'Dokumente',
      value: metrics?.documents?.total || 0,
      subtitle: `${metrics?.documents?.recent || 0} heute`,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      trend: metrics?.documents?.growth_rate
    },
    {
      title: 'Benutzer',
      value: metrics?.users?.total || 0,
      subtitle: `${metrics?.users?.active || 0} aktiv`,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      trend: metrics?.users?.active_rate
    },
    {
      title: 'Fehler',
      value: metrics?.errors?.unresolved || 0,
      subtitle: `${metrics?.errors?.critical || 0} kritisch`,
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      alert: metrics?.errors?.critical > 0
    },
    {
      title: 'Aktivitäten',
      value: metrics?.activity?.today || 0,
      subtitle: 'Heute',
      icon: Activity,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((metric, index) => {
          const Icon = metric.icon;
          const showTrend = metric.trend !== undefined;
          const isPositive = showTrend && parseFloat(metric.trend) > 0;
          
          return (
            <Card key={index} className={metric.alert ? 'border-red-300' : ''}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-xs text-gray-600 mb-1">{metric.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                    <p className="text-xs text-gray-500 mt-1">{metric.subtitle}</p>
                    
                    {showTrend && (
                      <div className="flex items-center gap-1 mt-2">
                        {isPositive ? (
                          <TrendingUp className="h-3 w-3 text-green-600" />
                        ) : (
                          <TrendingDown className="h-3 w-3 text-red-600" />
                        )}
                        <span className={`text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                          {metric.trend}%
                        </span>
                      </div>
                    )}
                  </div>
                  <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                    <Icon className={`h-5 w-5 ${metric.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}