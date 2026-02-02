import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, CreditCard, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function PaymentInstallmentPlanner({ results }) {
  const [selectedTenant, setSelectedTenant] = useState('');
  const [installments, setInstallments] = useState('3');
  const [firstPaymentDate, setFirstPaymentDate] = useState('');
  const [plans, setPlans] = useState({});

  const tenantsWithBalance = results.filter(r => r.result > 0); // Only those with payment due

  const handleGeneratePlan = () => {
    if (!selectedTenant || !firstPaymentDate) {
      toast.error('Wähle einen Mieter und ein Zahlungsdatum');
      return;
    }

    const selectedResult = tenantsWithBalance.find(r => r.id === selectedTenant);
    if (!selectedResult) return;

    const totalAmount = selectedResult.result;
    const numInstallments = parseInt(installments);
    const amountPerInstallment = totalAmount / numInstallments;

    const installmentPlan = [];
    const startDate = new Date(firstPaymentDate);

    for (let i = 0; i < numInstallments; i++) {
      const dueDate = new Date(startDate);
      dueDate.setMonth(dueDate.getMonth() + i);

      installmentPlan.push({
        number: i + 1,
        dueDate: dueDate.toISOString().split('T')[0],
        amount: amountPerInstallment,
        status: 'pending'
      });
    }

    const updated = { ...plans, [selectedTenant]: installmentPlan };
    setPlans(updated);
    toast.success(`Ratenzahlungsplan für ${numInstallments} Raten erstellt`);
    setSelectedTenant('');
    setFirstPaymentDate('');
    setInstallments('3');
  };

  const getTenantName = (tenantId) => {
    const result = tenantsWithBalance.find(r => r.id === tenantId);
    return result?.tenant_id || tenantId;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Ratenzahlungsplan
        </CardTitle>
        <CardDescription>Erstelle Ratenzahlungspläne für Nachzahlungen</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <p className="font-medium mb-1">Mieter mit Nachzahlung:</p>
            <p>{tenantsWithBalance.length} Mieter müssen nachzahlen</p>
          </div>
        </div>

        <div className="space-y-4 bg-gray-50 rounded-lg p-4 border">
          <div className="space-y-2">
            <Label>Mieter (mit Nachzahlung)</Label>
            <Select value={selectedTenant} onValueChange={setSelectedTenant}>
              <SelectTrigger>
                <SelectValue placeholder="Mieter wählen" />
              </SelectTrigger>
              <SelectContent>
                {tenantsWithBalance.map(result => (
                  <SelectItem key={result.id} value={result.id}>
                    {getTenantName(result.id)} - {formatCurrency(result.result)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Anzahl Raten</Label>
              <Select value={installments} onValueChange={setInstallments}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2 Raten</SelectItem>
                  <SelectItem value="3">3 Raten</SelectItem>
                  <SelectItem value="4">4 Raten</SelectItem>
                  <SelectItem value="6">6 Raten</SelectItem>
                  <SelectItem value="12">12 Raten</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Erste Zahlungsfälligkeit</Label>
              <Input
                type="date"
                value={firstPaymentDate}
                onChange={(e) => setFirstPaymentDate(e.target.value)}
              />
            </div>
          </div>

          <Button onClick={handleGeneratePlan} className="w-full gap-2">
            <Calendar className="w-4 h-4" />
            Plan erstellen
          </Button>
        </div>

        {Object.entries(plans).length > 0 && (
          <div className="space-y-4">
            <h3 className="font-semibold">Ratenzahlungspläne:</h3>
            {Object.entries(plans).map(([tenantId, plan]) => (
              <Card key={tenantId} className="bg-gradient-to-br from-green-50 to-transparent">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">{getTenantName(tenantId)}</CardTitle>
                  <CardDescription>
                    {plan.length} Raten à {formatCurrency(plan[0].amount)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {plan.map((installment, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 bg-white rounded border text-sm"
                      >
                        <div>
                          <p className="font-medium">Rate {installment.number}</p>
                          <p className="text-gray-600">
                            Fällig: {new Date(installment.dueDate).toLocaleDateString('de-DE')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{formatCurrency(installment.amount)}</p>
                          <p className="text-xs text-gray-500">
                            {installment.status === 'pending' ? 'Ausstehend' : 'Bezahlt'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {tenantsWithBalance.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>Alle Mieter haben kein Guthaben/keine Nachzahlung</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}