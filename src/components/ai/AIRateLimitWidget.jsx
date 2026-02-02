import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';

export default function AIRateLimitWidget({ userId }) {
  const [rateLimit, setRateLimit] = useState(null);

  useEffect(() => {
    if (userId) {
      checkRateLimit();
    }
  }, [userId]);

  async function checkRateLimit() {
    try {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      const [logs, settings] = await Promise.all([
        base44.entities.AIUsageLog.filter({
          user_email: userId,
          created_date: { $gte: oneHourAgo.toISOString() }
        }),
        base44.entities.AISettings.list()
      ]);

      const setting = settings?.[0];
      const limit = setting?.rate_limit_per_user_hour || 20;
      const used = logs?.length || 0;
      const remaining = Math.max(0, limit - used);
      const percent = Math.round((used / limit) * 100);

      setRateLimit({
        remaining,
        limit,
        used,
        percent
      });
    } catch (error) {
      console.error('Failed to check rate limit:', error);
    }
  }

  if (!rateLimit) return null;

  const getColor = () => {
    if (rateLimit.percent >= 100) return 'bg-red-500';
    if (rateLimit.percent >= 80) return 'bg-orange-500';
    return 'bg-green-500';
  };

  return (
    <Badge variant="outline" className="gap-2">
      <Clock className="w-3 h-3" />
      <span className="text-xs">
        {rateLimit.remaining}/{rateLimit.limit} Anfragen verfügbar
      </span>
      <div className={`w-2 h-2 rounded-full ${getColor()}`} />
    </Badge>
  );
}