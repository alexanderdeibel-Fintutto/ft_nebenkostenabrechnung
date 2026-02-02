import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import StripeCheckoutButton from '../components/tools/StripeCheckoutButton';
import PayPalCheckoutButton from '../components/tools/PayPalCheckoutButton';
import KlarnaCheckoutButton from '../components/tools/KlarnaCheckoutButton';
import SepaTransferInstructions from '../components/tools/SepaTransferInstructions';
import { motion } from 'framer-motion';
import { CreditCard, Trash2 } from 'lucide-react';

export default function PaymentManagement() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState('stripe');

  useEffect(() => {
    loadPurchases();
  }, []);

  const loadPurchases = async () => {
    try {
      const user = await base44.auth.me();
      const data = await base44.asServiceRole.entities.ToolPurchase.filter(
        { user_email: user.email },
        '-purchased_at',
        50
      );
      setPurchases(data);
    } catch (error) {
      console.error('Error loading purchases:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800'
    };
    return <Badge className={styles[status]}>{status.toUpperCase()}</Badge>;
  };

  const paymentMethods = [
    {
      id: 'stripe',
      name: '💳 Kreditkarte (Stripe)',
      description: 'Sofortpayment mit Visa, Mastercard',
      component: <StripeCheckoutButton productKey="CALC_PREMIUM" variant="default" className="w-full" />
    },
    {
      id: 'paypal',
      name: '🅿️ PayPal',
      description: 'Sicher und schnell mit PayPal',
      component: <PayPalCheckoutButton productKey="CALC_PREMIUM" price={29.99} className="w-full" />
    },
    {
      id: 'klarna',
      name: '🛒 Klarna',
      description: 'Sofort, Später zahlen oder Ratenkauf',
      component: <KlarnaCheckoutButton productKey="CALC_PREMIUM" price={29.99} className="w-full" />
    },
    {
      id: 'sepa',
      name: '🏦 SEPA Überweisung',
      description: 'Kostenlose Banküberweisung',
      component: <SepaTransferInstructions productKey="CALC_PREMIUM" price={29.99} />
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-orange-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <CreditCard className="w-8 h-8 text-purple-600" />
            Zahlungsmanagement
          </h1>
          <p className="text-gray-600">Verwalte deine Zahlungen und Premium-Module</p>
        </motion.div>

        {/* Payment Methods */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 20 }}
          transition={{ delay: 0.1 }}
          className="mt-8 mb-12"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Zahlungsart wählen</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {paymentMethods.map((method) => (
              <motion.div
                key={method.id}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedPayment(method.id)}
                className="cursor-pointer"
              >
                <Card 
                  className={`p-4 transition-all ${
                    selectedPayment === method.id
                      ? 'ring-2 ring-purple-600 bg-purple-50'
                      : 'hover:shadow-lg'
                  }`}
                >
                  <h3 className="font-bold text-gray-900">{method.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{method.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Selected Payment Method */}
          <motion.div
            key={selectedPayment}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm"
          >
            {paymentMethods.find(m => m.id === selectedPayment)?.component}
          </motion.div>
        </motion.div>

        {/* Purchase History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 20 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Deine Käufe</h2>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            </div>
          ) : purchases.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-gray-600">Noch keine Käufe vorhanden</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {purchases.map((purchase) => (
                <motion.div
                  key={purchase.id}
                  whileHover={{ x: 5 }}
                >
                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900">{purchase.module_id}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Zahlart: <span className="font-medium">{purchase.payment_method.toUpperCase()}</span>
                          {' '} | {new Date(purchase.purchased_at).toLocaleDateString('de-DE')}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-lg font-bold text-gray-900">€{purchase.price.toFixed(2)}</p>
                          {getStatusBadge(purchase.status)}
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}