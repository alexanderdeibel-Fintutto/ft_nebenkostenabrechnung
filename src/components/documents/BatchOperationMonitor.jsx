import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Loader, CheckCircle, AlertCircle, Pause } from 'lucide-react';

export default function BatchOperationMonitor() {
  const [operations, setOperations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadOperations();
    const interval = setInterval(loadOperations, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadOperations = async () => {
    try {
      const ops = await base44.entities.BatchOperation.list('-created_date', 50);
      setOperations(ops || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load operations:', error);
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'processing':
        return <Loader className="h-5 w-5 text-blue-600 animate-spin" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      case 'pending':
        return <Pause className="h-5 w-5 text-gray-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredOps = filter === 'all' 
    ? operations 
    : operations.filter(op => op.status === filter);

  if (loading) {
    return <p className="text-xs text-gray-600">Lade Operationen...</p>;
  }

  return (
    <div className="space-y-3">
      {/* Filter Tabs */}
      <div className="flex gap-1">
        {['all', 'pending', 'processing', 'completed', 'failed'].map(status => (
          <Button
            key={status}
            onClick={() => setFilter(status)}
            variant={filter === status ? 'default' : 'outline'}
            className="text-xs h-7"
          >
            {status === 'all' ? 'Alle' : status.charAt(0).toUpperCase() + status.slice(1)}
            <span className="ml-1 bg-white/20 px-1.5 rounded text-xs">
              {status === 'all' 
                ? operations.length 
                : operations.filter(op => op.status === status).length}
            </span>
          </Button>
        ))}
      </div>

      {/* Operations List */}
      <div className="space-y-2">
        {filteredOps.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-gray-600">Keine Operationen gefunden</p>
            </CardContent>
          </Card>
        ) : (
          filteredOps.map((op) => (
            <Card key={op.id} className={`border-l-4 ${
              op.status === 'completed' ? 'border-l-green-600' :
              op.status === 'processing' ? 'border-l-blue-600' :
              op.status === 'failed' ? 'border-l-red-600' :
              'border-l-gray-600'
            }`}>
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  {getStatusIcon(op.status)}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-xs">
                        {op.operation_type.replace(/_/g, ' ').toUpperCase()}
                      </span>
                      <Badge className={`${getStatusColor(op.status)} text-xs`}>
                        {op.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <div>
                        <p className="text-xs text-gray-600">Initiiert von</p>
                        <p className="text-xs font-medium">{op.initiated_by}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">Insgesamt</p>
                        <p className="text-xs font-medium">{op.total_items} Elemente</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-600">Fortschritt</span>
                        <span className="text-xs font-semibold">
                          {op.processed_items}/{op.total_items}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            op.status === 'completed' ? 'bg-green-600' :
                            op.status === 'failed' ? 'bg-red-600' :
                            'bg-blue-600'
                          }`}
                          style={{
                            width: `${op.total_items > 0 ? (op.processed_items / op.total_items) * 100 : 0}%`
                          }}
                        />
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="bg-green-50 p-1 rounded">
                        <p className="text-gray-600">✓ Erfolgreich</p>
                        <p className="font-bold text-green-700">{op.successful_items}</p>
                      </div>
                      <div className="bg-red-50 p-1 rounded">
                        <p className="text-gray-600">✗ Fehler</p>
                        <p className="font-bold text-red-700">{op.failed_items}</p>
                      </div>
                      <div className="bg-gray-50 p-1 rounded">
                        <p className="text-gray-600">⏱ %</p>
                        <p className="font-bold text-gray-700">{op.progress_percentage}%</p>
                      </div>
                    </div>

                    {/* Timeline */}
                    {op.started_at && (
                      <div className="text-xs text-gray-600 mt-2">
                        <p>Start: {new Date(op.started_at).toLocaleString('de-DE')}</p>
                        {op.completed_at && (
                          <p>Abschluss: {new Date(op.completed_at).toLocaleString('de-DE')}</p>
                        )}
                        {op.estimated_completion && op.status === 'processing' && (
                          <p>ETA: {new Date(op.estimated_completion).toLocaleString('de-DE')}</p>
                        )}
                      </div>
                    )}

                    {/* Error Message */}
                    {op.error_message && (
                      <div className="mt-2 p-1.5 bg-red-50 rounded">
                        <p className="text-xs text-red-700 font-semibold mb-0.5">Fehler</p>
                        <p className="text-xs text-red-600">{op.error_message}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}