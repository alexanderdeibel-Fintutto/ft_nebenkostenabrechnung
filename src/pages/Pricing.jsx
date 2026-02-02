import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';

export default function PricingPage() {
  const [billing, setBilling] = useState('monthly'); // monthly | yearly
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (err) {
        setUser(null);
      }
    };
    loadUser();
  }, []);

  const plans = [
    {
      id: 'free',
      name: 'Free',
      description: 'Für Einsteiger',
      price: 0,
      billing: 'forever',
      features: [
        { name: 'Bis 10 Abrechnungen/Monat', included: true },
        { name: '1 Immobilie', included: true },
        { name: 'Standard Kostenarten', included: true },
        { name: 'Basis Export (PDF)', included: true },
        { name: 'Multi-Property', included: false },
        { name: 'AI Cost Allocation', included: false },
        { name: 'Vermietify Sync', included: false },
        { name: 'REST API', included: false }
      ],
      cta: 'Jetzt starten',
      highlight: false
    },
    {
      id: 'premium',
      name: 'Premium',
      description: 'Für Profis',
      price: billing === 'monthly' ? 29.99 : 299.90,
      billing: billing,
      savings: billing === 'yearly' ? '17% Ersparnis' : null,
      features: [
        { name: 'Unbegrenzte Abrechnungen', included: true },
        { name: 'Unbegrenzte Immobilien', included: true },
        { name: 'Custom Kostenarten', included: true },
        { name: 'Advanced Export (PDF, Excel)', included: true },
        { name: 'Multi-Property', included: true },
        { name: 'AI Cost Allocation', included: true },
        { name: 'Vermietify Sync', included: true },
        { name: 'REST API (100 calls/Tag)', included: true }
      ],
      cta: 'Premium starten',
      highlight: true,
      trial: '14 Tage kostenlos'
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'Für Teams',
      price: 'Custom',
      billing: 'custom',
      features: [
        { name: 'Alles von Premium', included: true },
        { name: 'Unbegrenzte API Calls', included: true },
        { name: 'Team Management', included: true },
        { name: 'Dedicated Support', included: true },
        { name: 'Custom Integrations', included: true },
        { name: 'SSO/LDAP', included: true },
        { name: 'Webhook Support', included: true },
        { name: 'SLA Garantie', included: true }
      ],
      cta: 'Demo buchen',
      highlight: false
    }
  ];

  const handleCheckout = async (planId) => {
    if (!user) {
      await base44.auth.redirectToLogin(window.location.href);
      return;
    }

    if (planId === 'free') {
      // Bereits im Free Plan
      window.location.href = createPageUrl('Dashboard');
      return;
    }

    if (planId === 'premium') {
      // Starte Checkout
      try {
        const response = await base44.functions.invoke('createStripeCheckout', {
          email: user.email,
          tier: 'premium',
          billing_cycle: billing,
          success_url: window.location.origin + createPageUrl('BillingSuccess'),
          cancel_url: window.location.href
        });
        if (response.checkout_url) {
          window.location.href = response.checkout_url;
        }
      } catch (error) {
        console.error('Checkout error:', error);
      }
    }

    if (planId === 'enterprise') {
      // Kontakt anfordern
      window.location.href = 'mailto:sales@nk-abrechnung.de?subject=Enterprise%20Demo%20Request';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30">
      {/* Header */}
      <div className="pt-16 pb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Transparente Preise für alle
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Starten Sie kostenlos, upgraden Sie, wenn Sie wachsen. Keine versteckten Gebühren.
        </p>

        {/* Billing Toggle */}
        <div className="flex justify-center gap-4 mb-12">
          <Button
            variant={billing === 'monthly' ? 'default' : 'outline'}
            onClick={() => setBilling('monthly')}
            className="px-6"
          >
            Monatlich
          </Button>
          <Button
            variant={billing === 'yearly' ? 'default' : 'outline'}
            onClick={() => setBilling('yearly')}
            className="px-6"
          >
            Jährlich
            <Badge className="ml-2 bg-green-600">-17%</Badge>
          </Button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto px-4 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map(plan => (
            <Card
              key={plan.id}
              className={`relative flex flex-col transition-all ${
                plan.highlight ? 'ring-2 ring-purple-600 md:scale-105' : ''
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-purple-600">Beliebt</Badge>
                </div>
              )}

              <CardContent className="p-8 flex flex-col h-full">
                {/* Plan Info */}
                <div className="mb-6">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-gray-600 text-sm">{plan.description}</p>
                </div>

                {/* Price */}
                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">
                      {typeof plan.price === 'number' ? `€${plan.price}` : plan.price}
                    </span>
                    {plan.billing !== 'custom' && plan.billing !== 'forever' && (
                      <span className="text-gray-600">/{plan.billing === 'yearly' ? 'Jahr' : 'Monat'}</span>
                    )}
                  </div>
                  {plan.savings && (
                    <p className="text-sm text-green-600 font-semibold mt-1">{plan.savings}</p>
                  )}
                  {plan.trial && (
                    <p className="text-sm text-purple-600 font-semibold mt-1">+ {plan.trial}</p>
                  )}
                </div>

                {/* CTA */}
                <Button
                  onClick={() => handleCheckout(plan.id)}
                  className={`w-full mb-6 ${
                    plan.highlight ? 'bg-purple-600 hover:bg-purple-700' : ''
                  }`}
                  variant={plan.highlight ? 'default' : 'outline'}
                >
                  {plan.cta}
                </Button>

                {/* Features */}
                <div className="space-y-3 flex-1">
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex gap-3">
                      {feature.included ? (
                        <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                      ) : (
                        <X className="w-5 h-5 text-gray-300 flex-shrink-0" />
                      )}
                      <span className={feature.included ? 'text-gray-900' : 'text-gray-400'}>
                        {feature.name}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto px-4 py-16 border-t">
        <h2 className="text-2xl font-bold mb-8 text-center">Häufig gestellte Fragen</h2>
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-lg border">
            <h4 className="font-semibold mb-2">Kann ich jederzeit kündigen?</h4>
            <p className="text-gray-600 text-sm">Ja, monatlich kündbar. Keine Bindung, keine Gebühren.</p>
          </div>
          <div className="p-4 bg-white rounded-lg border">
            <h4 className="font-semibold mb-2">Gibt es ein Rückgaberecht?</h4>
            <p className="text-gray-600 text-sm">30 Tage Geld-zurück-Garantie auf alle Premium-Pläne.</p>
          </div>
          <div className="p-4 bg-white rounded-lg border">
            <h4 className="font-semibold mb-2">Kann ich upgraden/downgraden?</h4>
            <p className="text-gray-600 text-sm">Jederzeit, Änderungen werden zum nächsten Abrechnungsdatum wirksam.</p>
          </div>
        </div>
      </div>
    </div>
  );
}