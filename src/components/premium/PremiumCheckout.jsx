import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CreditCard, Check, ArrowLeft, Lock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { STRIPE_PRODUCTS } from '../tools/stripeProducts';

/**
 * Premium Checkout für Zähler-App
 * Verarbeitet Stripe-Zahlungen für Premium-Upgrades
 */
export default function PremiumCheckout({ 
  selectedTier,
  onBack,
  onSuccess
}) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [billingInterval, setBillingInterval] = useState('monthly');

  const productKey = `ZAEHLER_${selectedTier.toUpperCase()}_${billingInterval === 'monthly' ? 'MONTHLY' : 'YEARLY'}`;
  const product = STRIPE_PRODUCTS[productKey];

  if (!product) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          Produkt nicht gefunden. Bitte versuchen Sie es später erneut.
        </AlertDescription>
      </Alert>
    );
  }

  const handleCheckout = async () => {
     setIsProcessing(true);
     setError(null);

     try {
       const response = await base44.functions.invoke('createStripeCheckout', {
         productKey,
         success_url: `${window.location.origin}/UpgradeSuccess?tier=${selectedTier}`,
         cancel_url: window.location.href,
         tier: selectedTier,
         billingInterval: billingInterval,
         source: 'premium_checkout',
         crossSellEventId: null
       });

       if (response.data?.checkoutUrl) {
         window.location.href = response.data.checkoutUrl;
       } else {
         throw new Error(response.data?.error || 'Checkout konnte nicht erstellt werden');
       }
     } catch (err) {
       console.error('Checkout error:', err);
       setError(err.message || 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.');
       setIsProcessing(false);
     }
   };

  const savings = billingInterval === 'yearly' 
    ? ((product.price / 12 * 12) - product.price).toFixed(2)
    : 0;

  return (
    <div className="max-w-2xl mx-auto">
      <Button
        variant="ghost"
        size="sm"
        onClick={onBack}
        className="mb-4"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Zurück zur Auswahl
      </Button>

      <Card className="p-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold mb-2">
            {product.name}
          </h2>
          <p className="text-gray-600">{product.description}</p>
        </div>

        {/* Billing Interval Toggle */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setBillingInterval('monthly')}
              className={`p-4 rounded-lg border-2 transition-all ${
                billingInterval === 'monthly'
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="font-semibold">Monatlich</div>
              <div className="text-2xl font-bold text-blue-600">
                €{STRIPE_PRODUCTS[`ZAEHLER_${selectedTier.toUpperCase()}_MONTHLY`]?.price}
              </div>
              <div className="text-sm text-gray-500">pro Monat</div>
            </button>

            <button
              onClick={() => setBillingInterval('yearly')}
              className={`p-4 rounded-lg border-2 transition-all relative ${
                billingInterval === 'yearly'
                  ? 'border-purple-600 bg-purple-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                Spare {savings}€
              </div>
              <div className="font-semibold">Jährlich</div>
              <div className="text-2xl font-bold text-purple-600">
                €{STRIPE_PRODUCTS[`ZAEHLER_${selectedTier.toUpperCase()}_YEARLY`]?.price}
              </div>
              <div className="text-sm text-gray-500">pro Jahr</div>
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="mb-6">
          <h3 className="font-semibold mb-3">Enthaltene Features:</h3>
          <ul className="space-y-2">
            {product.features.map((feature, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Checkout Button */}
        <Button
          onClick={handleCheckout}
          disabled={isProcessing}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          size="lg"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Weiterleitung zu Stripe...
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4 mr-2" />
              Jetzt kaufen - €{product.price}
            </>
          )}
        </Button>

        <div className="mt-4 text-center text-xs text-gray-500">
          <Lock className="w-3 h-3 inline mr-1" />
          Sichere Zahlung via Stripe
        </div>

        <div className="mt-4 pt-4 border-t text-center space-y-1">
          <p className="text-sm text-gray-600">✓ Jederzeit kündbar</p>
          <p className="text-sm text-gray-600">✓ 14 Tage Geld-zurück-Garantie</p>
          <p className="text-sm text-gray-600">✓ Keine versteckten Kosten</p>
        </div>
      </Card>
    </div>
  );
}