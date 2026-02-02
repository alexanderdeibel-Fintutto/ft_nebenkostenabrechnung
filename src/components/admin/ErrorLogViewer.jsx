import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { format } from 'date-fns';

export default function ErrorLogViewer() {
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadErrors();
  }, [filter]);

  const loadErrors = async () => {
    try {
      setLoading(true);
      let allErrors = await base44.entities.ErrorLog.list('-created_date', 50);
      
      if (filter === 'unresolved') {
        allErrors = allErrors.filter(e => !e.resolved);
      } else if (filter === 'critical') {
        allErrors = allErrors.filter(e => e.severity === 'critical');
      }
      
      setErrors(allErrors || []);
    } catch (error) {
      console.error('Failed to load errors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (errorId) => {
    try {
      const user = await base44.auth.me();
      await base44.entities.ErrorLog.update(errorId, {
        resolved: true,
        resolved_by: user.email,
        resolved_at: new Date().toISOString()
      });
      await loadErrors();
    } catch (error) {
      console.error('Failed to resolve error:', error);
    }
  };

  const severityColors = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-orange-100 text-orange-800',
    critical: 'bg-red-100 text-red-800'
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader className="h-5 w-5 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">Error Logs</CardTitle>
          <div className="flex gap-2">
            {['all', 'unresolved', 'critical'].map(f => (
              <Button
                key={f}
                onClick={() => setFilter(f)}
                variant={filter === f ? 'default' : 'outline'}
                size="sm"
                className="h-7 text-xs"
              >
                {f === 'all' ? 'Alle' : f === 'unresolved' ? 'Offen' : 'Kritisch'}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {errors.length === 0 ? (
          <p className="text-xs text-gray-500 text-center py-4">Keine Fehler gefunden</p>
        ) : (
          errors.map((error) => (
            <div
              key={error.id}
              className="p-3 bg-gray-50 rounded border border-gray-200"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge className={`text-xs ${severityColors[error.severity]}`}>
                      {error.severity}
                    </Badge>
                    <Badge className="text-xs bg-blue-100 text-blue-800">
                      {error.error_type}
                    </Badge>
                    {error.resolved && (
                      <Badge className="text-xs bg-green-100 text-green-800">
                        Behoben
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm font-medium text-gray-900">{error.message}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-600">
                    <span>{format(new Date(error.created_date), 'dd.MM.yyyy HH:mm')}</span>
                    {error.user_email && <span>{error.user_email}</span>}
                    {error.endpoint && <span>{error.endpoint}</span>}
                  </div>
                </div>
                {!error.resolved && (
                  <Button
                    onClick={() => handleResolve(error.id)}
                    size="sm"
                    className="h-7 gap-1"
                  >
                    <CheckCircle className="h-3 w-3" />
                    Beheben
                  </Button>
                )}
              </div>
              {error.stack_trace && (
                <details className="mt-2">
                  <summary className="text-xs text-gray-600 cursor-pointer">
                    Stack Trace anzeigen
                  </summary>
                  <pre className="text-xs bg-gray-900 text-gray-100 p-2 rounded mt-1 overflow-x-auto">
                    {error.stack_trace}
                  </pre>
                </details>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}