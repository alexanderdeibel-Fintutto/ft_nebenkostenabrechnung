import React from 'react';
import { Button } from '@/components/ui/button';
import { usePricing } from './usePricing';
import { redirectToCheckout } from '../integrations/stripe/api';
import { useSubscription } from '../integrations/stripe/hooks';
import { toast } from 'sonner';
import APP_CONFIG from '../config/appConfig';

export default function PricingUpgradeButton({ tier = 'pro', children = 'Upgrade', billingPeriod = 'monthly' }) {
  const { data: pricingList, loading: pricingLoading } = usePricing(APP_CONFIG.id);
  const { userEmail, loading: subLoading } = useSubscription();
  const [redirecting, setRedirecting] = React.useState(false);

  const loading = pricingLoading || subLoading;
  const pricing = pricingList.find(t => t.tier === tier);

  const handleCheckout = async () => {
    const stripePriceId = billingPeriod === 'yearly' 
      ? pricing?.yearly_price_id 
      : pricing?.monthly_price_id;

    if (!stripePriceId) {
      toast.error('Stripe Price-ID nicht verfügbar');
      return;
    }

    if (!userEmail) {
      toast.error('Bitte loggen Sie sich ein, um fortzufahren.');
      return;
    }

    try {
       setRedirecting(true);
       await redirectToCheckout(stripePriceId, userEmail, {
         success_url: `${window.location.origin}/UpgradeSuccess?session_id={CHECKOUT_SESSION_ID}`,
         cancel_url: window.location.href,
         tier: tier,
         billingInterval: billingPeriod === 'yearly' ? 'yearly' : 'monthly',
         source: 'pricing_button',
         app_id: APP_CONFIG.id,
         crossSellEventId: null
       });
     } catch (error) {
       console.error('Checkout error:', error);
       toast.error('Fehler beim Öffnen des Checkouts. Bitte versuchen Sie es erneut.');
       setRedirecting(false);
     }
  };

  if (loading) {
    return <Button disabled>{children}</Button>;
  }

  return (
    <Button
      onClick={handleCheckout}
      disabled={redirecting}
      className="bg-purple-600 hover:bg-purple-700"
    >
      {redirecting ? 'Weiterleitung...' : children}
    </Button>
  );
}