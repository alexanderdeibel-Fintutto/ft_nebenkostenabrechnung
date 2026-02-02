import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Trash2, RotateCw, Copy, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';

export default function ShareOperationsPanel({ shares = [], onUpdate, onDelete }) {
  const [selected, setSelected] = useState([]);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [operation, setOperation] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);

  const filteredShares = useMemo(() => {
    let filtered = shares;

    if (filter !== 'all') {
      filtered = filtered.filter(s => s.status === filter);
    }

    return filtered.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.created_date) - new Date(a.created_date);
      } else if (sortBy === 'email') {
        return a.target_email.localeCompare(b.target_email);
      }
      return 0;
    });
  }, [shares, filter, sortBy]);

  const isAllSelected = selected.length === filteredShares.length && filteredShares.length > 0;

  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelected([]);
    } else {
      setSelected(filteredShares.map(s => s.id));
    }
  };

  const handleExecuteOperation = async () => {
    setProcessing(true);
    setResult(null);

    try {
      if (operation === 'delete') {
        await onDelete(selected);
        setResult({ success: true, message: `${selected.length} Freigaben gelöscht` });
      } else if (operation === 'revoke') {
        await onUpdate(selected, { status: 'revoked' });
        setResult({ success: true, message: `${selected.length} Freigaben widerrufen` });
      } else if (operation === 'extend') {
        await onUpdate(selected, { status: 'extended' });
        setResult({ success: true, message: `${selected.length} Freigaben verlängert` });
      }

      setSelected([]);
      setOperation(null);
      setTimeout(() => setResult(null), 3000);
    } catch (error) {
      setResult({ success: false, message: error.message });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex gap-2 flex-wrap items-center">
        <select
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setSelected([]);
          }}
          className="px-3 py-1 border rounded text-xs"
        >
          <option value="all">Alle</option>
          <option value="active">Aktiv</option>
          <option value="expired">Abgelaufen</option>
          <option value="revoked">Widerrufen</option>
          <option value="extended">Verlängert</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-1 border rounded text-xs"
        >
          <option value="date">Nach Datum</option>
          <option value="email">Nach Email</option>
        </select>

        {selected.length > 0 && (
          <div className="flex gap-1 ml-auto">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setOperation('extend')}
              disabled={processing}
            >
              <RotateCw className="h-3 w-3 mr-1" />
              Verlängern ({selected.length})
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setOperation('revoke')}
              disabled={processing}
            >
              Widerrufen ({selected.length})
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => setOperation('delete')}
              disabled={processing}
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Löschen ({selected.length})
            </Button>
          </div>
        )}
      </div>

      {/* Result */}
      {result && (
        <div
          className={`p-3 rounded-lg flex items-center gap-2 ${
            result.success
              ? 'bg-green-50 border border-green-200'
              : 'bg-red-50 border border-red-200'
          }`}
        >
          {result.success ? (
            <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-red-600 flex-shrink-0" />
          )}
          <p
            className={`text-xs font-medium ${
              result.success ? 'text-green-900' : 'text-red-900'
            }`}
          >
            {result.message}
          </p>
        </div>
      )}

      {/* Shares Table */}
      <div className="space-y-2">
        {/* Header */}
        <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border font-medium text-xs">
          <Checkbox checked={isAllSelected} onCheckedChange={handleSelectAll} />
          <div className="flex-1">Email</div>
          <div className="w-20">Status</div>
          <div className="w-24">Erstellt</div>
        </div>

        {/* Rows */}
        {filteredShares.length > 0 ? (
          filteredShares.map(share => (
            <Card key={share.id}>
              <CardContent className="p-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={selected.includes(share.id)}
                    onCheckedChange={() => {
                      setSelected(prev =>
                        prev.includes(share.id)
                          ? prev.filter(x => x !== share.id)
                          : [...prev, share.id]
                      );
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{share.target_email}</p>
                    <p className="text-xs text-gray-600 truncate">{share.document_name}</p>
                  </div>
                  <Badge
                    variant={
                      share.status === 'active' ? 'default' : 'outline'
                    }
                    className="text-xs flex-shrink-0"
                  >
                    {share.status}
                  </Badge>
                  <span className="text-xs text-gray-600 w-24 flex-shrink-0">
                    {new Date(share.created_date).toLocaleDateString('de-DE', {
                      month: 'short',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500 text-xs">Keine Freigaben</div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={!!operation} onOpenChange={() => setOperation(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {operation === 'delete'
                ? 'Freigaben löschen?'
                : operation === 'revoke'
                ? 'Freigaben widerrufen?'
                : 'Freigaben verlängern?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {operation === 'delete'
                ? `${selected.length} Freigaben werden gelöscht und können nicht wiederhergestellt werden.`
                : operation === 'revoke'
                ? `${selected.length} Empfänger verlieren den Zugriff.`
                : `${selected.length} Freigaben werden verlängert.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogAction
            onClick={handleExecuteOperation}
            disabled={processing}
            className={operation === 'delete' ? 'bg-red-600 hover:bg-red-700' : ''}
          >
            {processing && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
            Bestätigen
          </AlertDialogAction>
          <AlertDialogCancel disabled={processing}>Abbrechen</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}