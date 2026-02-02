import React, { useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { useSubscription } from '../integrations/stripe/hooks';
import { redirectToCheckout } from '../integrations/stripe/api';
import { toast } from 'sonner';
import APP_CONFIG from '../config/appConfig';

export default function CrossSellToast({ recommendation, onAccept, onDismiss }) {
  const { messaging, recommendation: rec } = recommendation;
  const { userEmail } = useSubscription();
  const [loading, setLoading] = React.useState(false);

  // Auto-dismiss nach 10 Sekunden
  useEffect(() => {
    const timer = setTimeout(onDismiss, 10000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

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
          source: 'cross_sell_toast',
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

  return (
    <div className="fixed bottom-4 right-4 z-50 w-full max-w-sm animate-in slide-in-from-right duration-300">
      <div className="bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden">
        {/* Progress Bar */}
        <div className="h-1 bg-gray-100">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 animate-[shrink_10s_linear]" 
               style={{ animation: 'shrink 10s linear forwards' }} />
        </div>
        
        <div className="p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl flex-shrink-0">{messaging?.icon || '✨'}</span>
            
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 mb-1">{messaging?.headline}</p>
              <p className="text-sm text-gray-600 line-clamp-2">{messaging?.body}</p>
              
              <button
                onClick={handleAccept}
                disabled={loading}
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Laden...' : messaging?.cta_text || 'Mehr erfahren'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
            
            <button 
              onClick={onDismiss}
              disabled={loading}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0 disabled:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
}