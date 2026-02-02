import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, Send, Download, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import PricingCheckout from './PricingCheckout';

export default function BatchOperations({ statements = [], onBatchAction }) {
  const [selected, setSelected] = useState(new Set());
  const [processing, setProcessing] = useState(false);

  const toggleSelect = (id) => {
    setSelected(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const selectAll = () => {
    setSelected(new Set(statements.map(s => s.id)));
  };

  const deselectAll = () => {
    setSelected(new Set());
  };

  const handleBatchDownload = async () => {
    if (selected.size === 0) {
      toast.error('Bitte wähle mindestens eine Abrechnung aus');
      return;
    }

    setProcessing(true);
    try {
      const selectedStmts = statements.filter(s => selected.has(s.id));
      
      // Für jeden selected statement, alle PDFs generieren
      let totalPdfs = 0;
      for (const stmt of selectedStmts) {
        // Hier würde man die PDFs für jeden Statement generieren
        totalPdfs++;
      }

      toast.success(`${totalPdfs} Abrechnungen werden vorbereitet...`);
      onBatchAction?.('download', Array.from(selected));
    } catch (error) {
      toast.error('Fehler bei Batch-Operation: ' + error.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleBatchSend = async () => {
    if (selected.size === 0) {
      toast.error('Bitte wähle mindestens eine Abrechnung aus');
      return;
    }

    setProcessing(true);
    try {
      const response = await base44.functions.invoke('batchSendOperatingCosts', {
        statement_ids: Array.from(selected)
      });

      toast.success(`${selected.size} Abrechnungen versendet!`);
      deselectAll();
      onBatchAction?.('send', Array.from(selected));
    } catch (error) {
      toast.error('Fehler beim Versand: ' + error.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleBatchDelete = async () => {
    if (selected.size === 0) {
      toast.error('Bitte wähle mindestens eine Abrechnung aus');
      return;
    }

    if (!window.confirm(`${selected.size} Abrechnungen wirklich löschen?`)) {
      return;
    }

    setProcessing(true);
    try {
      // Würde Backend-Function aufrufen um Abrechnungen zu löschen
      toast.success(`${selected.size} Abrechnungen gelöscht!`);
      deselectAll();
      onBatchAction?.('delete', Array.from(selected));
    } catch (error) {
      toast.error('Fehler beim Löschen: ' + error.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <PricingCheckout feature="batch_operations">
      <div className="space-y-4">
        {/* Selection Controls */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <span className="font-semibold">
                Ausgewählt: {selected.size} von {statements.length}
              </span>
              <div className="space-x-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={selectAll}
                  disabled={statements.length === 0}
                >
                  Alle auswählen
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={deselectAll}
                >
                  Keine
                </Button>
              </div>
            </div>

            {/* Statement List */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {statements.map(stmt => (
                <div 
                  key={stmt.id} 
                  className={`p-3 rounded-lg border-2 transition-all flex items-center gap-3 ${
                    selected.has(stmt.id)
                      ? 'border-purple-300 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Checkbox
                    checked={selected.has(stmt.id)}
                    onCheckedChange={() => toggleSelect(stmt.id)}
                  />
                  <div className="flex-1">
                    <div className="font-medium text-sm">{stmt.property_id}</div>
                    <div className="text-xs text-gray-600">
                      {stmt.period_start} - {stmt.period_end}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">€{stmt.total_costs?.toFixed(2) || '0.00'}</div>
                    <div className={`text-xs font-medium ${
                      stmt.status === 'sent' ? 'text-green-600' :
                      stmt.status === 'calculated' ? 'text-blue-600' :
                      'text-amber-600'
                    }`}>
                      {stmt.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Batch Actions */}
        {selected.size > 0 && (
          <Card className="border-purple-200 bg-purple-50">
            <CardContent className="p-4">
              <div className="space-y-3">
                <Alert>
                  <AlertDescription className="text-sm">
                    🎯 <strong>{selected.size} Abrechnung(en)</strong> für Batch-Operationen ausgewählt
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-3 gap-2">
                  <Button
                    onClick={handleBatchDownload}
                    disabled={processing}
                    variant="outline"
                    className="w-full"
                  >
                    {processing ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4 mr-2" />
                    )}
                    <span className="hidden sm:inline">Alle </span>PDFs
                  </Button>

                  <Button
                    onClick={handleBatchSend}
                    disabled={processing}
                    className="w-full"
                  >
                    {processing ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4 mr-2" />
                    )}
                    <span className="hidden sm:inline">Alle </span>Versenden
                  </Button>

                  <Button
                    onClick={handleBatchDelete}
                    disabled={processing}
                    variant="destructive"
                    className="w-full"
                  >
                    Löschen
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </PricingCheckout>
  );
}