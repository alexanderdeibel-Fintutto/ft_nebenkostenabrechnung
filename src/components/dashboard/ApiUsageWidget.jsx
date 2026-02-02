import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Activity, TrendingUp, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function ApiUsageWidget() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalRequests: 0,
    activeKeys: 0,
    errorRate: 0,
    lastUsed: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApiStats();
  }, []);

  const loadApiStats = async () => {
    try {
      const keys = await base44.entities.ApiKey.list();
      
      const totalRequests = keys.reduce((sum, key) => sum + (key.usage_count || 0), 0);
      const activeKeys = keys.filter(k => k.is_active && (!k.expires_at || new Date(k.expires_at) > new Date())).length;
      
      // Find most recent usage
      const lastUsedKey = keys
        .filter(k => k.last_used)
        .sort((a, b) => new Date(b.last_used) - new Date(a.last_used))[0];
      
      setStats({
        totalRequests,
        activeKeys,
        errorRate: 0, // Would need error tracking entity
        lastUsed: lastUsedKey?.last_used
      });
    } catch (error) {
      console.error('Error loading API stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const metrics = [
    {
      label: 'API-Anfragen',
      value: stats.totalRequests.toLocaleString('de-DE'),
      icon: Activity,
      color: 'text-blue-600',
      bg: 'bg-blue-100'
    },
    {
      label: 'Aktive Keys',
      value: stats.activeKeys,
      icon: CheckCircle,
      color: 'text-green-600',
      bg: 'bg-green-100'
    },
    {
      label: 'Fehlerrate',
      value: `${stats.errorRate.toFixed(1)}%`,
      icon: AlertCircle,
      color: stats.errorRate > 5 ? 'text-red-600' : 'text-gray-600',
      bg: stats.errorRate > 5 ? 'bg-red-100' : 'bg-gray-100'
    }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {metrics.map((metric, idx) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="text-center"
          >
            <div className={`w-12 h-12 ${metric.bg} rounded-lg flex items-center justify-center mx-auto mb-2`}>
              <metric.icon className={`w-6 h-6 ${metric.color}`} />
            </div>
            <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
            <div className="text-xs text-gray-500">{metric.label}</div>
          </motion.div>
        ))}
      </div>

      {stats.lastUsed && (
        <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>Letzte Anfrage:</span>
            <span className="font-medium text-gray-900">
              {new Date(stats.lastUsed).toLocaleString('de-DE')}
            </span>
          </div>
        </div>
      )}

      {stats.activeKeys === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center gap-2 text-sm text-yellow-800">
            <AlertCircle className="w-4 h-4" />
            <span>Keine aktiven API-Keys</span>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <Button
          onClick={() => navigate('/ApiKeyManager')}
          variant="outline"
          size="sm"
          className="flex-1"
        >
          Keys verwalten
        </Button>
        <Button
          onClick={() => navigate('/ApiDocs')}
          variant="outline"
          size="sm"
          className="flex-1"
        >
          API Docs
        </Button>
      </div>
    </div>
  );
}