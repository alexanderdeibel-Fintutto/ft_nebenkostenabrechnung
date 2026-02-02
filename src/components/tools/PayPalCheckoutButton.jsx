import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PayPalCheckoutButton({ 
  productKey = 'CALC_PREMIUM',
  userTier = 'free',
  price = 29.99,
  variant = 'default',
  className = '',
  tier = null,
  billingInterval = 'once',
  source = 'paypal_button',
  crossSellEventId = null
}) {
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/createPayPalCheckout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productKey,
          price,
          returnUrl: window.location.href + '?payment=paypal_success',
          cancelUrl: window.location.href,
          tier,
          billingInterval,
          source,
          crossSellEventId
        })
      });

      const data = await response.json();
      if (data.approvalUrl) {
        window.location.href = data.approvalUrl;
      } else {
        throw new Error(data.error || 'PayPal Checkout fehlgeschlagen');
      }
    } catch (error) {
      console.error('PayPal checkout error:', error);
      alert('❌ Fehler: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <Button
        onClick={handleCheckout}
        disabled={isLoading}
        variant={variant}
        className={`w-full bg-[#0070BA] hover:bg-[#005EA6] text-white font-bold ${className}`}
      >
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        💳 PayPal zahlen
      </Button>
    </motion.div>
  );
}