import React from 'react';
import { X, ArrowRight, Sparkles, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSubscription } from '../integrations/stripe/hooks';
import { redirectToCheckout } from '../integrations/stripe/api';
import { toast } from 'sonner';
import APP_CONFIG from '../config/appConfig';

export default function CrossSellModal({ recommendation, onAccept, onDismiss }) {
  const { messaging, personalization, recommendation: rec } = recommendation;
  const { userEmail } = useSubscription();
  const [loading, setLoading] = React.useState(false);

  const handleAccept = async () => {
    // Wenn es ein Stripe-Upgrade ist
    if (rec?.target_tier && rec?.stripe_price_id) {
      if (!userEmail) {
        toast.error('Bitte loggen Sie sich ein');
        return;
      }
      
      setLoading(true);
      try {
        await redirectToCheckout(rec.stripe_price_id, userEmail, {
          success_url: `${window.location.origin}/UpgradeSuccess?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: window.location.href,
          tier: rec.target_tier,
          billingInterval: rec.billing_interval || 'monthly',
          source: 'cross_sell_modal',
          crossSellEventId: recommendation.event_id,
          app_id: rec.target_app || APP_CONFIG.id
        });
      } catch (error) {
        console.error('Checkout error:', error);
        toast.error('Fehler beim Öffnen des Checkouts');
        setLoading(false);
      }
      return;
    }

    // Ansonsten normale Navigation
    onAccept();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header mit Gradient */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
          <button 
            onClick={onDismiss}
            className="absolute top-4 right-4 p-1.5 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center text-3xl">
              {messaging?.icon || '✨'}
            </div>
            {rec?.priority === 'high' && (
              <Sparkles className="w-6 h-6 text-yellow-300 animate-pulse" />
            )}
          </div>
          
          <h2 className="text-2xl font-bold mb-2">{messaging?.headline}</h2>
          
          {personalization?.user_name && (
            <p className="text-white/80 text-sm">
              Speziell für dich, {personalization.user_name}
            </p>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-600 mb-6 leading-relaxed">{messaging?.body}</p>
          
          {/* Personalisierte Vorteile */}
          {(personalization?.savings_amount || personalization?.time_savings || personalization?.specific_benefit) && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <p className="font-semibold text-green-800 mb-2 flex items-center gap-2">
                <Check className="w-5 h-5" />
                Dein Vorteil
              </p>
              <ul className="space-y-2 text-sm text-green-700">
                {personalization.savings_amount && (
                  <li className="flex items-center gap-2">
                    <span>💰</span>
                    <span>Spare {personalization.savings_amount}€</span>
                  </li>
                )}
                {personalization.time_savings && (
                  <li className="flex items-center gap-2">
                    <span>⏱️</span>
                    <span>Spare {personalization.time_savings}</span>
                  </li>
                )}
                {personalization.specific_benefit && (
                  <li className="flex items-center gap-2">
                    <span>✅</span>
                    <span>{personalization.specific_benefit}</span>
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* CTAs */}
          <div className="space-y-3">
            <Button
              onClick={handleAccept}
              disabled={loading}
              className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium rounded-xl"
            >
              {loading ? 'Weiterleitung...' : messaging?.cta_text || 'Jetzt entdecken'}
              {!loading && <ArrowRight className="w-5 h-5 ml-2" />}
            </Button>
            
            <button
              onClick={onDismiss}
              disabled={loading}
              className="w-full px-6 py-2.5 text-gray-500 text-sm hover:text-gray-700 transition-colors disabled:opacity-50"
            >
              {messaging?.dismiss_text || 'Vielleicht später'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}