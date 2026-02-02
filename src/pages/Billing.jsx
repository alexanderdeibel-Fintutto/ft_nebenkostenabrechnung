import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CreditCard, Download, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import UpgradeButton from '@/components/integrations/stripe/UpgradeButton';
import { usePremiumAccess } from '@/components/hooks/usePremiumAccess';

export default function Billing() {
  const [user, setUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const { isPremium } = usePremiumAccess();

  useEffect(() => {
    const loadData = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);

        // Lade Abo-Info (würde von Backend kommen)
        if (isPremium) {
          setSubscription({
            id: 'sub_123abc',
            status: 'active',
            plan: 'Premium Monthly',
            price: 29.99,
            currency: 'EUR',
            billingCycle: 'monthly',
            nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('de-DE'),
            startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toLocaleDateString('de-DE')
          });

          setPaymentMethod({
            type: 'card',
            last4: '4242',
            expiry: '12/26',
            brand: 'Visa'
          });
        }

        // Simulierte Rechnungen
        setInvoices([
          {
            id: 'inv_001',
            date: new Date().toLocaleDateString('de-DE'),
            amount: 29.99,
            status: 'paid',
            period: 'Jan 2026'
          },
          {
            id: 'inv_002',
            date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toLocaleDateString('de-DE'),
            amount: 29.99,
            status: 'paid',
            period: 'Dec 2025'
          }
        ]);
      } catch (error) {
        console.error('Error loading billing:', error);
      }
    };

    loadData();
  }, [isPremium]);

  if (!user) {
    return <div className="text-center py-12">Lädt...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Billing & Abonnement</h1>
          <p className="text-gray-600 mt-1">Verwalte dein Abonnement und Zahlungsmethoden</p>
        </div>

        <Tabs defaultValue="subscription" className="w-full">
          <TabsList>
            <TabsTrigger value="subscription">Abonnement</TabsTrigger>
            <TabsTrigger value="invoices">Rechnungen</TabsTrigger>
            <TabsTrigger value="payment">Zahlungsart</TabsTrigger>
          </TabsList>

          {/* Subscription Tab */}
          <TabsContent value="subscription">
            {subscription ? (
              <Card>
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-bold">{subscription.plan}</h3>
                        <Badge className="bg-green-600">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Aktiv
                        </Badge>
                      </div>
                      <p className="text-2xl font-bold text-purple-600">€{subscription.price}/Monat</p>
                    </div>
                    <Button variant="outline" className="text-red-600 border-red-300">
                      Kündigen
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-600">Start Datum</div>
                      <div className="font-semibold">{subscription.startDate}</div>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-600">Nächste Abrechnung</div>
                      <div className="font-semibold">{subscription.nextBillingDate}</div>
                    </div>
                  </div>

                  <Alert className="border-blue-200 bg-blue-50">
                    <AlertCircle className="w-4 h-4 text-blue-600" />
                    <AlertDescription className="text-blue-800">
                      Dein Abonnement wird automatisch erneuert. Kein Commit – kündige jederzeit.
                    </AlertDescription>
                  </Alert>

                  <div className="pt-4 border-t">
                    <h4 className="font-semibold mb-3">Premium Features</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        Unbegrenzte Abrechnungen
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        AI Cost Allocation
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        Vermietify Sync
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        REST API Access
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-6">
                  <div className="text-center space-y-4">
                    <p className="text-gray-600">Du nutzt derzeit den kostenlosen Plan</p>
                    <UpgradeButton />
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Invoices Tab */}
          <TabsContent value="invoices">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Rechnungshistorie</h3>
                <div className="space-y-2">
                  {invoices.map(invoice => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                    >
                      <div className="flex-1">
                        <div className="font-medium">{invoice.period}</div>
                        <div className="text-sm text-gray-600">{invoice.date}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">€{invoice.amount.toFixed(2)}</div>
                        <Badge variant={invoice.status === 'paid' ? 'default' : 'secondary'}>
                          {invoice.status === 'paid' ? 'Bezahlt' : 'Ausstehend'}
                        </Badge>
                      </div>
                      <Button size="icon" variant="ghost">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment Tab */}
          <TabsContent value="payment">
            {paymentMethod ? (
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="p-4 bg-gradient-to-r from-gray-800 to-gray-900 rounded-lg text-white">
                    <div className="text-sm opacity-75 mb-8">Kreditkarte</div>
                    <div className="text-lg font-mono mb-8">•••• •••• •••• {paymentMethod.last4}</div>
                    <div className="flex justify-between items-end">
                      <div>
                        <div className="text-xs opacity-75">Gültig bis</div>
                        <div className="font-mono">{paymentMethod.expiry}</div>
                      </div>
                      <div className="text-2xl font-bold opacity-75">{paymentMethod.brand}</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1">
                      Zahlungsart ändern
                    </Button>
                    <Button variant="outline" className="flex-1">
                      Entfernen
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <CreditCard className="w-8 h-8 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600 mb-4">Keine Zahlungsart hinterlegt</p>
                  <Button>Zahlungsart hinzufügen</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}