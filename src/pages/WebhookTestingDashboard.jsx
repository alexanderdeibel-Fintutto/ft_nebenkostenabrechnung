import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle, Send } from 'lucide-react';

export default function WebhookTestingDashboard() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const webhooks = [
    { name: 'Stripe', id: 'stripe', color: 'blue' },
    { name: 'PayPal', id: 'paypal', color: 'orange' },
    { name: 'Klarna', id: 'klarna', color: 'pink' },
    { name: 'SEPA', id: 'sepa', color: 'green' }
  ];

  const testWebhook = async (webhookId) => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('verifyAllWebhooks', {
        webhookType: webhookId,
        headers: {
          'stripe-signature': 'test_sig',
          'paypal-transmission-id': 'test_id',
          'paypal-transmission-time': new Date().toISOString(),
          'x-klarna-signature': 'test_sig'
        },
        body: JSON.stringify({ test: true })
      });

      setResults(prev => [...prev, {
        webhook: webhookId,
        success: response.data?.success,
        timestamp: new Date().toLocaleTimeString()
      }]);
    } catch (error) {
      console.error('Webhook test error:', error);
      setResults(prev => [...prev, {
        webhook: webhookId,
        success: false,
        error: error.message,
        timestamp: new Date().toLocaleTimeString()
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 p-6">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">🔗 Webhook Testing Dashboard</h1>
          <p className="text-gray-600 mb-8">Test alle Zahlungs-Webhooks</p>
        </motion.div>

        {/* Test Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          {webhooks.map(webhook => (
            <Button
              key={webhook.id}
              onClick={() => testWebhook(webhook.id)}
              disabled={loading}
              className={`bg-${webhook.color}-600 hover:bg-${webhook.color}-700 text-white`}
            >
              <Send className="w-4 h-4 mr-2" />
              {webhook.name}
            </Button>
          ))}
        </motion.div>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 20 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="glass">
            <CardHeader>
              <CardTitle>Test-Ergebnisse ({results.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {results.length === 0 ? (
                <p className="text-gray-600 text-center py-8">Noch keine Tests durchgeführt</p>
              ) : (
                <div className="space-y-2">
                  {results.map((result, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        {result.success ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-red-600" />
                        )}
                        <div>
                          <p className="font-medium text-gray-900">{result.webhook.toUpperCase()}</p>
                          <p className="text-xs text-gray-600">{result.timestamp}</p>
                        </div>
                      </div>
                      <Badge className={result.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                        {result.success ? '✓ OK' : '✗ Fehler'}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}