import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, TrendingUp, TrendingDown } from 'lucide-react';

export default function NKChangeTracking({ changes }) {
  if (!changes || changes.length === 0) return null;

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="text-base">Änderungen vom Vorjahr</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {changes.map((change, idx) => (
          <div key={idx} className="flex items-center justify-between p-2 bg-white rounded">
            <span className="text-sm font-medium">{change.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                {change.old_value.toFixed(2)} €
              </span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-semibold">
                {change.new_value.toFixed(2)} €
              </span>
              <Badge 
                variant={change.percentage_change > 0 ? 'destructive' : 'secondary'}
                className="ml-2"
              >
                {change.percentage_change > 0 ? '+' : ''}{change.percentage_change.toFixed(1)}%
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}