import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, Download, Edit2, Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function BillingHistory() {
  const [user, setUser] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);

        // Mock data - in production would come from Stripe
        setInvoices([
          {
            id: 'inv_001',
            date: '2026-01-01',
            amount: 29.99,
            status: 'paid',
            plan: 'Premium - Monthly',
            downloadUrl: '#'
          },
          {
            id: 'inv_002',
            date: '2025-12-01',
            amount: 29.99,
            status: 'paid',
            plan: 'Premium - Monthly',
            downloadUrl: '#'
          }
        ]);

        setPaymentMethods([
          {
            id: 'pm_001',
            type: 'card',
            brand: 'visa',
            last4: '4242',
            expiry: '12/26',
            isDefault: true
          }
        ]);

        setSubscription({
          plan: 'Premium',
          status: 'active',
          price: 29.99,
          cycle: 'monthly',
          nextBilling: '2026-02-01',
          daysUntilRenewal: 6
        });
      } catch (error) {
        console.error('Error loading billing data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (!user || loading) {
    return <div className="text-center py-12">Lädt...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Billing & Invoices</h1>
          <p className="text-gray-600">Manage subscriptions, invoices and payment methods</p>
        </div>

        <Tabs defaultValue="subscription" className="w-full">
          <TabsList>
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="payment">Payment Methods</TabsTrigger>
          </TabsList>

          {/* Subscription */}
          <TabsContent value="subscription">
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{subscription.plan}</h3>
                    <p className="text-gray-600">
                      €{subscription.price}/{subscription.cycle === 'monthly' ? 'Monat' : 'Jahr'}
                    </p>
                  </div>
                  <Badge className="bg-green-600">{subscription.status}</Badge>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Nächste Abrechnung</p>
                  <p className="font-semibold mb-2">{subscription.nextBilling}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full"
                      style={{ width: `${(subscription.daysUntilRenewal / 30) * 100}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    {subscription.daysUntilRenewal} Tage verbleibend
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline">Auf Plan ändern</Button>
                  <Button variant="outline" className="text-red-600">
                    Kündigen
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Invoices */}
          <TabsContent value="invoices">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-3">
                  {invoices.map(inv => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <div>
                        <div className="font-semibold">{inv.plan}</div>
                        <div className="text-sm text-gray-600">{inv.date}</div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="font-semibold">€{inv.amount.toFixed(2)}</div>
                          <Badge
                            className={
                              inv.status === 'paid' ? 'bg-green-600' : 'bg-yellow-600'
                            }
                          >
                            {inv.status === 'paid' ? '✓ Paid' : 'Pending'}
                          </Badge>
                        </div>
                        <Button size="sm" variant="ghost">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment Methods */}
          <TabsContent value="payment">
            <Card>
              <CardContent className="p-6 space-y-4">
                {paymentMethods.map(pm => (
                  <div
                    key={pm.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div>
                      <div className="font-semibold">
                        {pm.brand.toUpperCase()} •••• {pm.last4}
                      </div>
                      <div className="text-sm text-gray-600">Expires {pm.expiry}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      {pm.isDefault && (
                        <Badge className="bg-blue-600">Default</Badge>
                      )}
                      <Button size="sm" variant="ghost">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                <Button className="w-full" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Payment Method
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}