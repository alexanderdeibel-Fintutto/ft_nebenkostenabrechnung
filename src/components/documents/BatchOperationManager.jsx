import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, XCircle, Loader, Zap, AlertCircle } from 'lucide-react';

export default function BatchOperationManager({ onOperationCreated }) {
  const [operations, setOperations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOperations();
    const interval = setInterval(loadOperations, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  const loadOperations = async () => {
    try {
      const ops = await base44.entities.BatchOperation.filter(
        { initiated_by: (await base44.auth.me()).email },
        '-created_date',
        10
      );
      setOperations(ops || []);
    } catch (error) {
      console.error('Failed to load operations:', error);
    } finally {
      setLoading(false);
    }
  };

  const createBatchOperation = async (operationType, documentIds, parameters) => {
    try {
      const user = await base44.auth.me();
      const operation = await base44.entities.BatchOperation.create({
        operation_type: operationType,
        total_items: documentIds.length,
        document_ids: documentIds,
        parameters,
        initiated_by: user.email
      });

      // Trigger processing
      await base44.functions.invoke('processBatchOperation', {
        batchId: operation.id
      });

      await loadOperations();
      onOperationCreated?.(operation);
    } catch (error) {
      console.error('Failed to create batch operation:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'processing':
        return <Loader className="h-4 w-4 text-blue-600 animate-spin" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-3">
        <Zap className="h-4 w-4 text-purple-600" />
        <h3 className="font-medium text-sm">Batch-Operationen</h3>
        <Badge variant="outline" className="text-xs">{operations.length}</Badge>
      </div>

      {loading ? (
        <p className="text-xs text-gray-600">Lade Operationen...</p>
      ) : operations.length === 0 ? (
        <p className="text-xs text-gray-600">Keine Operationen vorhanden</p>
      ) : (
        <div className="max-h-48 overflow-y-auto space-y-1">
          {operations.map((op) => (
            <Card key={op.id}>
              <CardContent className="p-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex gap-2 flex-1">
                    {getStatusIcon(op.status)}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold capitalize">
                        {op.operation_type.replace(/_/g, ' ')}
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {op.successful_items}/{op.total_items} erfolgreich
                      </p>
                      {op.progress_percentage > 0 && op.progress_percentage < 100 && (
                        <div className="w-full bg-gray-200 rounded h-1 mt-1">
                          <div
                            className="bg-blue-600 h-1 rounded"
                            style={{ width: `${op.progress_percentage}%` }}
                          />
                        </div>
                      )}
                      {op.error_message && (
                        <p className="text-xs text-red-600 mt-1">
                          Fehler: {op.error_message}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-xs whitespace-nowrap ${
                      op.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : op.status === 'failed'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {op.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}