import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, FileText, Mail, FileArchive, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/components/services/supabaseClient';
import { toast } from 'sonner';

/**
 * NK-App Pricing-Seite
 * Zeigt die 5 Stripe-Produkte & ermöglicht Checkout
 */
export default function NKPricing() {
  const [billingPeriod, setBillingPeriod] = useState('monthly');
  const [loading, setLoading] = useState(false);

  // NK-Produkte definieren
  const products = [
    {
      id: 'nk-einzel',
      name: 'NK Einzel',
      stripe_id: 'prod_TrGvGCe8s7D5Ft',
      monthly_price: 9.99,
      yearly_price: 99.90,
      description: 'Für kleine Immobilien',
      features: [
        'Bis zu 3 Mietverträge',
        'Basis-Kostenarten',
        'Manuelle Abrechnung',
        'PDF-Export',
        'Email-Support'
      ],
      icon: FileText,
      is_popular: false
    },
    {
      id: 'nk-pro',
      name: 'NK Pro',
      stripe_id: 'prod_TrGwA2CL9D4eFr',
      monthly_price: 29.99,
      yearly_price: 299.90,
      description: 'Für mittlere Immobilien',
      features: [
        'Bis zu 20 Mietverträge',
        'Alle BetrKV-Kostenarten',
        'AI-Umlageneigung Vorschläge',
        'PDF + Email-Versand',
        'Heizkosten (HeizkostenV)',
        'Priorisierter Support'
      ],
      icon: Zap,
      is_popular: true
    },
    {
      id: 'nk-briefversand',
      name: 'NK Briefversand',
      stripe_id: 'prod_TrH0oXK5SUbZgO',
      monthly_price: 15.99,
      yearly_price: 159.90,
      description: 'LetterXpress Integration',
      features: [
        'Automatischer Briefversand',
        'Standardbrief',
        'Pro Abrechnung: +€0.89',
        'Tracking & Status',
        'Bis 50 Abrechnung/Monat',
        'Email-Support'
      ],
      icon: FileArchive,
      is_popular: false
    },
    {
      id: 'nk-einschreiben',
      name: 'NK Einschreiben',
      stripe_id: 'prod_TrH1i3aSQfHQwl',
      monthly_price: 24.99,
      yearly_price: 249.90,
      description: 'Beglaubigter Versand',
      features: [
        'Einschreiben mit Rückschein',
        'Pro Abrechnung: +€3.50',
        'Rechtskonformität',
        'Vollständiges Tracking',
        'Bis 50 Abrechnung/Monat',
        'Premium-Support'
      ],
      icon: Mail,
      is_popular: false
    },
    {
      id: 'nk-profi-paket',
      name: 'Abrechnungs-Profi-Paket',
      stripe_id: 'prod_TrH34Lh4XwwtqW',
      monthly_price: 79.99,
      yearly_price: 799.90,
      description: 'Alles inklusive',
      features: [
        'Unbegrenzte Mietverträge',
        'Alle BetrKV-Kostenarten',
        'AI-Allocation + Optimierung',
        'PDF + Email + Briefversand',
        'Heizkosten vollständig',
        'Multi-Property Support',
        'API-Zugang',
        'Telefonischer 24/7 Support'
      ],
      icon: Zap,
      is_popular: false
    }
  ];

  const handleCheckout = async (product) => {
    try {
      setLoading(true);
      const user = await supabase.auth.getUser();
      
      if (!user?.data?.user) {
        toast.error('Bitte melden Sie sich an');
        return;
      }

      // Stripe checkout aufrufen
      const response = await fetch('/.netlify/functions/createStripeCheckout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          price_id: billingPeriod === 'monthly' ? product.stripe_id : `${product.stripe_id}_yearly`,
          user_email: user.data.user.email
        })
      });

      const data = await response.json();
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      }
    } catch (error) {
      toast.error('Checkout konnte nicht gestartet werden');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Nebenkostenabrechnung leicht gemacht
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Wähle den perfekten Plan für deine Anforderungen
          </p>

          {/* Billing Toggle */}
          <div className="flex justify-center items-center gap-4 mb-8">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${
                billingPeriod === 'monthly'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              Monatlich
            </button>
            <button
              onClick={() => setBillingPeriod('yearly')}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${
                billingPeriod === 'yearly'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              Jährlich
              <span className="ml-2 text-sm text-yellow-500 font-bold">
                20% sparen
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {products.map((product) => {
            const Icon = product.icon;
            const price = billingPeriod === 'monthly' ? product.monthly_price : product.yearly_price;

            return (
              <Card
                key={product.id}
                className={`relative transition-all flex flex-col ${
                  product.is_popular
                    ? 'ring-2 ring-purple-600 shadow-xl md:scale-105'
                    : 'hover:shadow-lg'
                }`}
              >
                {product.is_popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-purple-600 text-white">⭐ Beliebt</Badge>
                  </div>
                )}

                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-5 h-5 text-purple-600" />
                    <CardTitle className="text-xl">{product.name}</CardTitle>
                  </div>
                  <CardDescription className="text-xs">{product.description}</CardDescription>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col">
                  {/* Price */}
                  <div className="mb-6">
                    <div className="text-3xl font-bold text-gray-900">
                      €{price.toFixed(2)}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {billingPeriod === 'monthly' ? '/Monat' : '/Jahr'}
                    </p>
                  </div>

                  {/* Features */}
                  <div className="space-y-2 mb-6 flex-1">
                    {product.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-xs text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* CTA */}
                  <Button
                    onClick={() => handleCheckout(product)}
                    disabled={loading}
                    className={`w-full ${
                      product.is_popular
                        ? 'bg-purple-600 hover:bg-purple-700'
                        : 'bg-gray-600 hover:bg-gray-700'
                    }`}
                  >
                    {loading ? 'Lädt...' : 'Jetzt starten'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* FAQ */}
        <div className="mt-16 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Häufig gestellte Fragen
          </h2>
          <div className="space-y-4">
            {[
              {
                q: 'Kann ich meinen Plan jederzeit wechseln?',
                a: 'Ja, upgrade oder downgrade jederzeit mit sofortiger Wirkung.'
              },
              {
                q: 'Gibt es versteckte Gebühren?',
                a: 'Nein, alle Preise sind transparent. Versand wird separat berechnet.'
              },
              {
                q: 'Wie lange ist die Kündigungsfrist?',
                a: 'Du kannst monatlich kündigen. Jahrespläne binden für 12 Monate.'
              }
            ].map((faq, idx) => (
              <div key={idx} className="bg-white p-4 rounded-lg shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-1 text-sm">{faq.q}</h3>
                <p className="text-gray-600 text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}