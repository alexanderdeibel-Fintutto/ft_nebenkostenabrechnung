import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';
import { Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AITopFeaturesWidget() {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const logs = await base44.entities.AIUsageLog.filter({
        created_date: { $gte: startOfMonth.toISOString() }
      });

      const byFeature = {};
      logs?.forEach(log => {
        const feature = log.feature || 'unknown';
        if (!byFeature[feature]) {
          byFeature[feature] = { name: feature, cost: 0, requests: 0 };
        }
        byFeature[feature].cost += log.cost_eur || 0;
        byFeature[feature].requests++;
      });

      const topFeatures = Object.values(byFeature)
        .sort((a, b) => b.cost - a.cost)
        .slice(0, 5);

      setFeatures(topFeatures);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Card><CardContent className="p-6">Lädt...</CardContent></Card>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-600" />
          Top 5 Features (diesen Monat)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {features.map((feature, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Badge className="bg-purple-600">{i + 1}</Badge>
                <div>
                  <div className="font-medium capitalize">{feature.name}</div>
                  <div className="text-sm text-gray-500">{feature.requests} Anfragen</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold">€{feature.cost.toFixed(2)}</div>
                <div className="text-xs text-gray-500">Kosten</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}