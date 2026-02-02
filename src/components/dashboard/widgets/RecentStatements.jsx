import React from 'react';
import { Badge } from '@/components/ui/badge';

const statements = [
  { id: 1, period: 'Jan-Dez 2024', status: 'sent', date: '2025-01-15' },
  { id: 2, period: 'Jan-Dez 2023', status: 'completed', date: '2024-01-20' }
];

export default function RecentStatements() {
  return (
    <div className="space-y-2">
      {statements.map(stmt => (
        <div key={stmt.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
          <div className="text-sm">{stmt.period}</div>
          <Badge variant={stmt.status === 'sent' ? 'default' : 'secondary'}>
            {stmt.status}
          </Badge>
        </div>
      ))}
    </div>
  );
}