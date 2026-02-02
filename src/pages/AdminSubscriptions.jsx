import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Search, Edit2, Trash2, Plus, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';

export default function AdminSubscriptions() {
  const [user, setUser] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const currentUser = await base44.auth.me();
        
        // Check if admin
        if (currentUser?.role !== 'admin') {
          window.location.href = createPageUrl('Dashboard');
          return;
        }

        setUser(currentUser);

        // Lade Subscriptions (würde von Backend kommen)
        setSubscriptions([
          {
            id: 1,
            user_email: 'user1@example.com',
            tier: 'premium',
            status: 'active',
            purchased_at: '2025-12-01',
            expires_at: '2026-01-01',
            total_spent: 29.99,
            renewal_count: 0
          },
          {
            id: 2,
            user_email: 'user2@example.com',
            tier: 'premium',
            status: 'cancelled',
            purchased_at: '2025-11-01',
            expires_at: '2025-12-01',
            total_spent: 59.98,
            renewal_count: 1
          }
        ]);

        setStatsData({
          total_subscriptions: 12,
          active_subscriptions: 10,
          monthly_revenue: 299.90,
          churn_rate: 8.3
        });
      } catch (error) {
        console.error('Error loading admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (!user) {
    return <div className="text-center py-12">Lädt...</div>;
  }

  const filteredSubs = subscriptions.filter(sub =>
    sub.user_email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExtendSubscription = async (subId) => {
    try {
      // Würde Backend-Call machen
      toast.success('Subscription um 30 Tage verlängert');
    } catch (error) {
      toast.error('Fehler beim Verlängern');
    }
  };

  const handleCancelSubscription = async (subId) => {
    if (!window.confirm('Subscription wirklich kündigen?')) return;
    try {
      // Würde Backend-Call machen
      toast.success('Subscription gekündigt');
    } catch (error) {
      toast.error('Fehler beim Kündigen');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin: Premium Subscriptions</h1>
          <p className="text-gray-600 mt-1">Verwalte alle Premium-Abos und Nutzungen</p>
        </div>

        {/* Stats */}
        {statsData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="text-sm text-gray-600 mb-1">Gesamt Abos</div>
                <div className="text-3xl font-bold">{statsData.total_subscriptions}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-sm text-gray-600 mb-1">Aktiv</div>
                <div className="text-3xl font-bold text-green-600">{statsData.active_subscriptions}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-sm text-gray-600 mb-1">Monatlicher Umsatz</div>
                <div className="text-3xl font-bold text-purple-600">€{statsData.monthly_revenue}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-sm text-gray-600 mb-1">Churn Rate</div>
                <div className="text-3xl font-bold text-red-600">{statsData.churn_rate}%</div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="subscriptions" className="w-full">
          <TabsList>
            <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="usage">Usage Analytics</TabsTrigger>
          </TabsList>

          {/* Subscriptions Tab */}
          <TabsContent value="subscriptions">
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex gap-2 mb-4">
                  <div className="flex-1 relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                    <Input
                      placeholder="Nach Email suchen..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Manuell hinzufügen
                  </Button>
                </div>

                <div className="space-y-2">
                  {filteredSubs.map(sub => (
                    <div
                      key={sub.id}
                      className="p-4 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-between hover:bg-gray-100 transition"
                    >
                      <div className="flex-1">
                        <div className="font-medium">{sub.user_email}</div>
                        <div className="text-sm text-gray-600">
                          {sub.purchased_at} → {sub.expires_at}
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <Badge className={sub.status === 'active' ? 'bg-green-600' : 'bg-gray-600'}>
                            {sub.status === 'active' ? '✓ Aktiv' : 'Gekündigt'}
                          </Badge>
                          <div className="text-sm font-semibold mt-1">€{sub.total_spent}</div>
                        </div>

                        <div className="flex gap-2">
                          {sub.status === 'active' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleExtendSubscription(sub.id)}
                              >
                                <Plus className="w-3 h-3" />
                                +30d
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600"
                                onClick={() => handleCancelSubscription(sub.id)}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Revenue Tab */}
          <TabsContent value="revenue">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Revenue Summary</h3>
                <Alert className="mb-4">
                  <AlertDescription className="text-sm">
                    📊 Detaillierte Revenue Reports werden von Stripe & PayPal direkt bereitgestellt
                  </AlertDescription>
                </Alert>
                <div className="space-y-2">
                  <div className="flex justify-between p-3 bg-gray-50 rounded">
                    <span>Monatlich (Jan 2026)</span>
                    <span className="font-bold">€299,90</span>
                  </div>
                  <div className="flex justify-between p-3 bg-gray-50 rounded">
                    <span>YTD (2026)</span>
                    <span className="font-bold">€299,90</span>
                  </div>
                  <div className="flex justify-between p-3 bg-gray-50 rounded">
                    <span>Lebenszeit</span>
                    <span className="font-bold">€599,80</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Usage Analytics */}
          <TabsContent value="usage">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Feature Usage Analytics</h3>
                <Alert>
                  <AlertDescription className="text-sm">
                    💡 Analysiere welche Premium Features am häufigsten genutzt werden
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}