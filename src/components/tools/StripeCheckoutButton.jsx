import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Lock, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { STRIPE_PRODUCTS } from './stripeProducts';

export default function StripeCheckoutButton({ 
  productKey = 'CALC_PREMIUM',
  userTier = 'free',
  onSuccess,
  onError,
  showPrice = true,
  showBadge = true,
  variant = 'default',
  size = 'default',
  className = ''
}) {
  const [isLoading, setIsLoading] = useState(false);
  const product = STRIPE_PRODUCTS[productKey];

  if (!product) {
    return <span className="text-red-500">Produkt nicht gefunden</span>;
  }

  const handleCheckout = async () => {
     setIsLoading(true);
     try {
       const { base44 } = await import('@/api/base44Client');
       const response = await base44.functions.invoke('createStripeCheckout', {
         productKey,
         success_url: `${window.location.href}?payment=success`,
         cancel_url: window.location.href,
         source: 'stripe_checkout_button',
         tier: product.tier || 'unknown',
         billingInterval: product.billingInterval || 'once',
         crossSellEventId: null
       });

       if (response.data?.checkoutUrl) {
         window.location.href = response.data.checkoutUrl;
       } else {
         throw new Error(response.data?.error || 'Checkout nicht möglich');
       }
     } catch (error) {
       console.error('Checkout error:', error);
       if (onError) onError(error);
     } finally {
       setIsLoading(false);
     }
   };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Button
        onClick={handleCheckout}
        disabled={isLoading}
        variant={variant}
        size={size}
        className={`relative ${className}`}
      >
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        {!isLoading && <Lock className="w-4 h-4 mr-2" />}
        
        <span>
          {product.name}
          {showPrice && <span className="ml-2 font-bold">€{product.price.toFixed(2)}</span>}
        </span>

        {showBadge && (
          <Badge className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-600 to-orange-500 text-white">
            {product.metadata?.category === 'bundle' && 'Bundle'}
            {product.metadata?.category === 'micro_payment' && 'Micro'}
          </Badge>
        )}
      </Button>
    </motion.div>
  );
}