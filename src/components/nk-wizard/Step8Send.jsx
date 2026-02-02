import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { supabase } from '@/components/services/supabaseClient';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Mail, Send, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import PricingCheckout from './PricingCheckout';

export default function Step8Send({ data, onComplete, onBack, onSaveDraft, isSaving }) {
  const [sendMethod, setSendMethod] = useState('email');
  const [selectedResults, setSelectedResults] = useState(new Set());
  const [sending, setSending] = useState(false);

  const { data: tenantResults = [], isLoading } = useQuery({
    queryKey: ['tenant-results-send', data.statement_id],
    queryFn: async () => {
      const { data: results, error } = await supabase
        .from('operating_cost_tenant_results')
        .select('*')
        .eq('statement_id', data.statement_id);
      if (error) return [];
      return results || [];
    }
  });

  // Load statement for property info
  const { data: statement } = useQuery({
    queryKey: ['statement-send', data.statement_id],
    queryFn: async () => {
      const { data: stmt, error } = await supabase
        .from('operating_cost_statements')
        .select('*')
        .eq('id', data.statement_id)
        .single();
      if (error) return null;
      return stmt;
    }
  });

  // Filter results that have tenants (exclude vacancies)
  const sendableResults = tenantResults.filter(r => !r.is_vacancy && r.tenant_id);

  // Load tenant emails
  const { data: tenants = [] } = useQuery({
    queryKey: ['tenants-send'],
    queryFn: async () => {
      const { data: tenantList, error } = await supabase
        .from('tenants')
        .select('*');
      if (error) return [];
      return tenantList || [];
    }
  });

  // Toggle result selection
  const toggleResult = (resultId) => {
    setSelectedResults(prev => {
      const newSet = new Set(prev);
      if (newSet.has(resultId)) {
        newSet.delete(resultId);
      } else {
        newSet.add(resultId);
      }
      return newSet;
    });
  };

  // Select all
  const selectAll = () => {
    setSelectedResults(new Set(sendableResults.map(r => r.id)));
  };

  // Deselect all
  const deselectAll = () => {
    setSelectedResults(new Set());
  };

  // Send mutation
  const sendMutation = useMutation({
    mutationFn: async () => {
      if (selectedResults.size === 0) {
        throw new Error('Bitte wähle mindestens einen Empfänger aus');
      }

      setSending(true);
      try {
        const response = await base44.functions.invoke('sendOperatingCostEmails', {
          statement_id: data.statement_id,
          tenant_result_ids: Array.from(selectedResults),
          send_method: sendMethod
        });
        return response.data;
      } finally {
        setSending(false);
      }
    },
    onSuccess: async (result) => {
      toast.success(`${selectedResults.size} Abrechnungen versendet!`);
      
      // Update statement status in Supabase
      await supabase
        .from('operating_cost_statements')
        .update({
          status: 'sent',
          sent_at: new Date().toISOString()
        })
        .eq('id', data.statement_id);

      // Call onComplete after a delay
      setTimeout(() => {
        onComplete?.();
      }, 2000);
    },
    onError: (error) => {
      toast.error('Fehler beim Versand: ' + error.message);
    }
  });

  const calculateCosts = () => {
    if (sendMethod === 'email') {
      return 0;
    } else if (sendMethod === 'letter') {
      return selectedResults.size * 1.5; // Estimate: 1.50€ per letter
    } else {
      return selectedResults.size * 2.5; // Email + Letter
    }
  };

  const getTenantInfo = (resultId) => {
    const result = tenantResults.find(r => r.id === resultId);
    const tenant = tenants.find(t => t.id === result?.tenant_id);
    return tenant;
  };

  const getMethodLabel = () => {
    switch (sendMethod) {
      case 'email': return 'E-Mail';
      case 'letter': return 'Brief (LetterXpress)';
      case 'both': return 'E-Mail + Brief';
      default: return '';
    }
  };

  const estimatedCosts = calculateCosts();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
          <p className="text-gray-600">Lade Ergebnisse...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Send className="w-6 h-6 text-purple-600" />
          Schritt 8: Versand
        </h2>
        <p className="text-gray-600 mt-1">
          Versende die Nebenkostenabrechnungen an deine Mieter
        </p>
      </div>

      {/* Send Method Selection */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">Versandmethode</h3>
          <div className="space-y-3">
            <PricingCheckout feature="email_send">
              <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="method"
                  value="email"
                  checked={sendMethod === 'email'}
                  onChange={(e) => setSendMethod(e.target.value)}
                  className="mr-3"
                />
                <div className="flex-1">
                  <div className="font-medium">📧 E-Mail</div>
                  <div className="text-sm text-gray-600">Versand per E-Mail (kostenlos)</div>
                </div>
                <Badge variant="secondary">0 €</Badge>
              </label>
            </PricingCheckout>

              <PricingCheckout feature="letter_send">
                <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="method"
                    value="letter"
                    checked={sendMethod === 'letter'}
                    onChange={(e) => setSendMethod(e.target.value)}
                    className="mr-3"
                  />
                  <div className="flex-1">
                    <div className="font-medium">📬 Brief (LetterXpress)</div>
                    <div className="text-sm text-gray-600">Versand per Postbrief (ca. 1,50 € pro Brief)</div>
                  </div>
                  <Badge variant="secondary">{(selectedResults.size * 1.5).toFixed(2)} €</Badge>
                </label>
              </PricingCheckout>

              <PricingCheckout feature="email_send">
                <PricingCheckout feature="letter_send">
                  <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="method"
                      value="both"
                      checked={sendMethod === 'both'}
                      onChange={(e) => setSendMethod(e.target.value)}
                      className="mr-3"
                    />
                    <div className="flex-1">
                      <div className="font-medium">✉️ Beides (E-Mail + Brief)</div>
                      <div className="text-sm text-gray-600">Versand per E-Mail und Postbrief</div>
                    </div>
                    <Badge variant="secondary">{(selectedResults.size * 2.5).toFixed(2)} €</Badge>
                  </label>
                </PricingCheckout>
              </PricingCheckout>
          </div>
        </CardContent>
      </Card>

      {/* Recipient Selection */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Empfänger ({selectedResults.size}/{sendableResults.length})</h3>
            <div className="space-x-2">
              <Button size="sm" variant="outline" onClick={selectAll}>
                Alle
              </Button>
              <Button size="sm" variant="outline" onClick={deselectAll}>
                Keine
              </Button>
            </div>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {sendableResults.map(result => {
              const tenant = getTenantInfo(result.id);
              return (
                <div
                  key={result.id}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedResults.has(result.id)
                      ? 'border-purple-300 bg-purple-50'
                      : 'border-gray-200'
                  }`}
                >
                  <label className="flex items-center gap-3 cursor-pointer">
                    <Checkbox
                      checked={selectedResults.has(result.id)}
                      onCheckedChange={() => toggleResult(result.id)}
                    />
                    <div className="flex-1">
                      <div className="font-medium">
                        {tenant?.first_name} {tenant?.last_name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {tenant?.email || 'Keine E-Mail'}
                      </div>
                    </div>
                    <Badge
                      variant={result.result > 0 ? 'destructive' : result.result < 0 ? 'secondary' : 'outline'}
                    >
                      {result.result > 0 ? '+' : ''}{result.result.toFixed(2)} €
                    </Badge>
                  </label>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Cost Summary */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold mb-3">Versandkosten-Übersicht</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Versandmethode:</span>
              <span className="font-medium">{getMethodLabel()}</span>
            </div>
            <div className="flex justify-between">
              <span>Anzahl Empfänger:</span>
              <span className="font-medium">{selectedResults.size}</span>
            </div>
            <div className="border-t pt-2 mt-2 flex justify-between text-lg font-bold">
              <span>Geschätzte Kosten:</span>
              <span className="text-purple-600">{estimatedCosts.toFixed(2)} €</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Warnings */}
      {sendMethod === 'letter' && selectedResults.size > 0 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Wichtig:</strong> Der Briefversand wird über LetterXpress durchgeführt. 
            Die Briefe werden innerhalb von 3-5 Geschäftstagen zugestellt.
          </AlertDescription>
        </Alert>
      )}

      {selectedResults.size === 0 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Bitte wähle mindestens einen Empfänger aus.
          </AlertDescription>
        </Alert>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack}>← Zurück</Button>
          <Button variant="outline" onClick={onSaveDraft} disabled={isSaving}>
            {isSaving ? 'Speichert...' : 'Speichern'}
          </Button>
        </div>
        <Button
          onClick={() => sendMutation.mutate()}
          disabled={selectedResults.size === 0 || sendMutation.isPending || sending}
        >
          {sendMutation.isPending || sending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Wird versendet...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              Jetzt versenden
            </>
          )}
        </Button>
      </div>
    </div>
  );
}