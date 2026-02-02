import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function KlarnaCheckoutButton({ 
  productKey = 'CALC_PREMIUM',
  price = 29.99,
  variant = 'default',
  className = '',
  tier = null,
  billingInterval = 'once',
  source = 'klarna_button',
  crossSellEventId = null
}) {
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/createKlarnaSession', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productKey,
          price,
          returnUrl: window.location.href + '?payment=klarna_success',
          tier,
          billingInterval,
          source,
          crossSellEventId
        })
      });

      const data = await response.json();
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else {
        throw new Error(data.error || 'Klarna Session fehlgeschlagen');
      }
    } catch (error) {
      console.error('Klarna checkout error:', error);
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
        className={`w-full bg-[#FFB3D9] hover:bg-[#FF99C8] text-black font-bold ${className}`}
      >
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        💸 Klarna Sofort Zahlen
      </Button>
    </motion.div>
  );
}