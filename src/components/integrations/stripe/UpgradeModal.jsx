import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Sparkles, Crown, Building, Star, Check, Loader2 } from 'lucide-react';
import { usePrices, useSubscription } from './hooks';
import { redirectToCheckout } from './api';
import { motion } from 'framer-motion';

const tierIcons = {
  starter: Zap,
  basic: Check,
  pro: Sparkles,
  premium: Crown,
  business: Building,
  bundle: Star
};

const tierColors = {
  starter: 'from-yellow-400 to-orange-500',
  basic: 'from-blue-400 to-cyan-500',
  pro: 'from-purple-400 to-pink-500',
  premium: 'from-amber-400 to-orange-600',
  business: 'from-gray-600 to-gray-800',
  bundle: 'from-orange-400 to-red-500'
};

export default function UpgradeModal({ 
  isOpen, 
  onClose, 
  appId, 
  showBundle = true, 
  highlightTier = "pro" 
}) {
  const [billingInterval, setBillingInterval] = useState('monthly');
  const [loading, setLoading] = useState(null);
  const { prices, loading: pricesLoading } = usePrices(appId);
  const { tier: currentTier, userEmail, hasBundle } = useSubscription();

  const handleUpgrade = async (priceId, tierName) => {
    if (!userEmail) {
      alert('Bitte melde dich an um fortzufahren');
      return;
    }

    setLoading(tierName);
    try {
       await redirectToCheckout(priceId, userEmail, { 
         success_url: `${window.location.origin}/UpgradeSuccess?session_id={CHECKOUT_SESSION_ID}`,
         cancel_url: window.location.href,
         tier: tierName,
         billingInterval: billingInterval === 'yearly' ? 'yearly' : 'monthly',
         source: 'upgrade_modal',
         app_id: appId,
         crossSellEventId: null
       });
     } catch (error) {
       console.error('Checkout error:', error);
       alert('Fehler beim Öffnen der Checkout-Seite');
       setLoading(null);
     }
  };

  const filteredPrices = prices.filter(p => {
    if (!showBundle && p.tier === 'bundle') return false;
    if (billingInterval === 'monthly') return p.interval === 'month';
    return p.interval === 'year';
  });

  const sortedPrices = filteredPrices.sort((a, b) => {
    const order = ['starter', 'basic', 'pro', 'premium', 'business', 'bundle'];
    return order.indexOf(a.tier) - order.indexOf(b.tier);
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            Wähle deinen Plan
          </DialogTitle>
        </DialogHeader>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4 my-6">
          <button
            onClick={() => setBillingInterval('monthly')}
            className={`px-4 py-2 rounded-lg transition ${
              billingInterval === 'monthly'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Monatlich
          </button>
          <button
            onClick={() => setBillingInterval('yearly')}
            className={`px-4 py-2 rounded-lg transition relative ${
              billingInterval === 'yearly'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Jährlich
            <Badge className="absolute -top-2 -right-2 bg-green-500 text-white text-xs">
              17% sparen
            </Badge>
          </button>
        </div>

        {/* Pricing Cards */}
        {pricesLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {sortedPrices.map((price) => {
              const Icon = tierIcons[price.tier] || Star;
              const isCurrentTier = currentTier === price.tier;
              const isHighlighted = highlightTier === price.tier;
              const gradient = tierColors[price.tier] || 'from-gray-400 to-gray-600';

              return (
                <motion.div
                  key={price.price_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`relative ${price.tier === 'bundle' ? 'md:col-span-3' : ''}`}
                >
                  <Card className={`relative overflow-hidden ${
                    isHighlighted ? 'border-2 border-indigo-500 shadow-lg' : ''
                  }`}>
                    {isHighlighted && (
                      <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-center py-1 text-sm font-semibold">
                        Empfohlen
                      </div>
                    )}
                    
                    <CardHeader className={isHighlighted ? 'pt-8' : ''}>
                      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center mb-4`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <CardTitle className="flex items-center justify-between">
                        <span className="text-xl">{price.name}</span>
                        {isCurrentTier && (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            Aktueller Plan
                          </Badge>
                        )}
                      </CardTitle>
                      <div className="mt-4">
                        <span className="text-4xl font-bold">{price.formatted_price}</span>
                        <span className="text-gray-500">
                          /{billingInterval === 'monthly' ? 'Monat' : 'Jahr'}
                        </span>
                      </div>
                      {price.description && (
                        <p className="text-sm text-gray-500 mt-2">{price.description}</p>
                      )}
                    </CardHeader>

                    <CardContent>
                      {price.features && (
                        <ul className="space-y-2 mb-6">
                          {price.features.map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm text-gray-700">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <Button
                        onClick={() => handleUpgrade(price.price_id, price.tier)}
                        disabled={loading === price.tier || isCurrentTier || hasBundle}
                        className={`w-full ${
                          isHighlighted
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700'
                            : ''
                        }`}
                      >
                        {loading === price.tier ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Wird geladen...
                          </>
                        ) : isCurrentTier ? (
                          'Aktueller Plan'
                        ) : hasBundle ? (
                          'Bundle aktiv'
                        ) : (
                          'Jetzt upgraden'
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 mt-6">
          <p>🔒 Sichere Zahlung über Stripe</p>
          <p className="mt-1">✅ 14 Tage Geld-zurück-Garantie</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}