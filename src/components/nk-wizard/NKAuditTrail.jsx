import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, User, Edit } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function NKAuditTrail({ statementId }) {
  const [trail, setTrail] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrail();
  }, [statementId]);

  const loadTrail = async () => {
    try {
      const data = await base44.entities.AuditLog.filter({
        entity_id: statementId,
        entity_type: 'operating_cost_statement'
      });
      setTrail(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-4 text-sm">Lade Historie...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Änderungsverlauf</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {trail.length === 0 ? (
            <p className="text-sm text-gray-500">Keine Änderungen vorhanden</p>
          ) : (
            trail.map((entry, idx) => (
              <div key={idx} className="flex gap-3 text-sm pb-3 border-b last:border-b-0">
                <div className="flex-shrink-0 mt-1">
                  <Edit className="w-4 h-4 text-gray-400" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">{entry.action}</div>
                  <div className="text-xs text-gray-600">
                    <User className="w-3 h-3 inline mr-1" />
                    {entry.user_email} • {new Date(entry.created_at).toLocaleString('de-DE')}
                  </div>
                  {entry.changes && (
                    <div className="text-xs text-gray-500 mt-1">
                      {Object.entries(entry.changes).map(([key, value]) => (
                        <div key={key}>
                          {key}: {JSON.stringify(value)}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}