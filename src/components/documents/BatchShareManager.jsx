import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertTriangle, CheckCircle, Loader2, Download, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

export default function BatchShareManager({ shares = [], onBatchUpdate, onBatchRevoke }) {
  const [selected, setSelected] = useState([]);
  const [open, setOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [action, setAction] = useState('revoke'); // 'revoke' or 'extend'
  const [result, setResult] = useState(null);

  const isAllSelected = selected.length === shares.length && shares.length > 0;

  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelected([]);
    } else {
      setSelected(shares.map(s => s.id));
    }
  };

  const handleSelectShare = (id) => {
    setSelected(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : [...prev, id]
    );
  };

  const handleBatchAction = async () => {
    setProcessing(true);
    setResult(null);

    try {
      if (action === 'revoke') {
        await onBatchRevoke(selected);
        setResult({
          success: true,
          message: `${selected.length} Freigaben widerrufen`,
          count: selected.length
        });
      } else if (action === 'extend') {
        await onBatchUpdate(selected, { status: 'extended' });
        setResult({
          success: true,
          message: `${selected.length} Freigaben verlängert`,
          count: selected.length
        });
      }

      setSelected([]);
      setTimeout(() => setOpen(false), 2000);
    } catch (error) {
      setResult({
        success: false,
        message: error.message,
        error: true
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={shares.length === 0}
          className="text-xs"
        >
          Batch-Operationen ({selected.length})
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Batch-Operationen für Freigaben</DialogTitle>
        </DialogHeader>

        {result ? (
          <div
            className={`p-4 rounded-lg flex items-center gap-3 ${
              result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}
          >
            {result.success ? (
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0" />
            )}
            <div>
              <p className={`font-medium ${result.success ? 'text-green-900' : 'text-red-900'}`}>
                {result.message}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Select All */}
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border">
              <Checkbox
                checked={isAllSelected}
                onCheckedChange={handleSelectAll}
              />
              <label className="text-sm font-medium cursor-pointer flex-1">
                Alle auswählen ({shares.length})
              </label>
            </div>

            {/* Shares List */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {shares.map(share => (
                <div
                  key={share.id}
                  className="flex items-center gap-2 p-3 border rounded-lg hover:bg-gray-50"
                >
                  <Checkbox
                    checked={selected.includes(share.id)}
                    onCheckedChange={() => handleSelectShare(share.id)}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {share.target_email}
                    </p>
                    <p className="text-xs text-gray-600 truncate">
                      {share.document_name || 'Dokument'}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {share.status || 'active'}
                  </Badge>
                </div>
              ))}
            </div>

            {selected.length > 0 && (
              <>
                {/* Action Selection */}
                <div className="space-y-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm font-medium text-blue-900">Aktion:</p>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value="revoke"
                        checked={action === 'revoke'}
                        onChange={(e) => setAction(e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">
                        Alle {selected.length} Freigaben widerrufen
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value="extend"
                        checked={action === 'extend'}
                        onChange={(e) => setAction(e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">
                        Alle {selected.length} Freigaben verlängern
                      </span>
                    </label>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    onClick={handleBatchAction}
                    disabled={processing}
                    className={action === 'revoke' ? 'bg-red-600 hover:bg-red-700' : ''}
                  >
                    {processing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {action === 'revoke' ? 'Widerrufen' : 'Verlängern'}
                  </Button>
                  <Button variant="outline" onClick={() => setOpen(false)}>
                    Abbrechen
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}