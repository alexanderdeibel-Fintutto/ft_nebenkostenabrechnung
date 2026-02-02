import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Plus, Edit3, Trash2 } from 'lucide-react';

export default function NKCostAuditTrail({ changes }) {
  const sortedChanges = useMemo(() => {
    if (!changes) return [];
    return [...changes].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [changes]);

  const getIcon = (action) => {
    switch (action) {
      case 'add':
        return <Plus className="w-4 h-4 text-green-600" />;
      case 'edit':
        return <Edit3 className="w-4 h-4 text-blue-600" />;
      case 'delete':
        return <Trash2 className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getActionLabel = (action) => {
    const labels = {
      add: 'Hinzugefügt',
      edit: 'Bearbeitet',
      delete: 'Gelöscht'
    };
    return labels[action] || action;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Änderungsverlauf
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sortedChanges.length === 0 ? (
          <div className="text-center py-6 text-gray-500">Keine Änderungen</div>
        ) : (
          <div className="space-y-3">
            {sortedChanges.map((change, idx) => (
              <div key={idx} className="flex gap-3 pb-3 border-b last:border-b-0">
                <div className="mt-1">{getIcon(change.action)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      variant={
                        change.action === 'add'
                          ? 'default'
                          : change.action === 'edit'
                          ? 'secondary'
                          : 'destructive'
                      }
                      className="text-xs"
                    >
                      {getActionLabel(change.action)}
                    </Badge>
                    <span className="font-medium text-sm">{change.field}</span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {change.old_value && (
                      <span>Vorher: {change.old_value} → </span>
                    )}
                    {change.new_value && (
                      <span>Nachher: {change.new_value}</span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(change.timestamp).toLocaleString('de-DE')} von {change.changed_by}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}