import React from 'react';
import { ArrowRight, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSubscription } from '../integrations/stripe/hooks';
import { redirectToCheckout } from '../integrations/stripe/api';
import { toast } from 'sonner';
import APP_CONFIG from '../config/appConfig';

export default function CrossSellInline({ recommendation, onAccept, onDismiss, variant = 'default' }) {
  const { messaging, recommendation: rec } = recommendation;
  const { userEmail } = useSubscription();
  const [loading, setLoading] = React.useState(false);

  const handleAccept = async () => {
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
          source: 'cross_sell_inline',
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
    onAccept();
  };

  if (variant === 'compact') {
    return (
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xl">{messaging?.icon || '✨'}</span>
            <div className="min-w-0">
              <p className="font-medium text-gray-900 truncate">{messaging?.headline}</p>
            </div>
          </div>
          
          <Button
            onClick={handleAccept}
            disabled={loading}
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 flex-shrink-0"
          >
            {loading ? 'Laden...' : messaging?.cta_text || 'Los'}
            {!loading && <ArrowRight className="w-4 h-4 ml-1" />}
          </Button>
        </div>
      </div>
    );
  }

  // Default: Full variant
  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{messaging?.icon || '✨'}</span>
            <div>
              {rec?.type === 'cross_app' && (
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">Empfehlung</span>
              )}
              <h3 className="font-bold text-lg">{messaging?.headline}</h3>
            </div>
          </div>
          {onDismiss && (
            <button onClick={onDismiss} className="p-1 hover:bg-white/20 rounded">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-6">
        <p className="text-gray-600 mb-4">{messaging?.body}</p>
        
        <div className="flex items-center gap-3">
          <Button
            onClick={handleAccept}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            {loading ? 'Weiterleitung...' : messaging?.cta_text || 'Jetzt entdecken'}
            {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
          </Button>
          
          {onDismiss && (
            <button
              onClick={onDismiss}
              disabled={loading}
              className="text-sm text-gray-500 hover:text-gray-700 disabled:opacity-50"
            >
              {messaging?.dismiss_text || 'Nicht jetzt'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}