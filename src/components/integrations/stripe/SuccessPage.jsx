import React, { useEffect, useState } from 'react';
import { trackEvent } from '../../analytics/GoogleAnalyticsInit';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, ArrowRight, Settings } from 'lucide-react';
import { useSubscription } from './hooks';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

export default function SuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refresh, tier, hasBundle } = useSubscription();
  const [loading, setLoading] = useState(true);

  const sessionId = searchParams.get('session_id');
  const appId = searchParams.get('app');

  useEffect(() => {
    // Track analytics event mit erweiterten Metadaten
    if (sessionId) {
      trackEvent('payment_success', { 
        session_id: sessionId,
        app_id: appId,
        tier: tier || 'unknown',
        has_bundle: !!hasBundle,
        source: searchParams.get('source'),
        cross_sell_event_id: searchParams.get('crossSellEventId'),
        timestamp: new Date().toISOString()
      });
    }

    // Trigger confetti
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#6366f1', '#8b5cf6', '#ec4899']
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#6366f1', '#8b5cf6', '#ec4899']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();

    // Refresh subscription status nach 2 Sekunden
    const timer = setTimeout(async () => {
      try {
        await refresh();
      } catch (error) {
        console.error('Subscription refresh error:', error);
      } finally {
        setLoading(false);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [refresh, sessionId, appId, tier, hasBundle]);

  const tierName = hasBundle ? 'Bundle' : (tier ? tier.charAt(0).toUpperCase() + tier.slice(1) : 'Premium');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl"
      >
        <Card className="border-2 border-indigo-200 shadow-xl">
          <CardContent className="pt-12 pb-8 text-center">
            {/* Success Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <CheckCircle className="w-12 h-12 text-white" />
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold text-gray-900 mb-4"
            >
              {loading ? 'Zahlung erfolgreich!' : `Willkommen bei ${tierName}! 🎉`}
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-gray-600 mb-8 max-w-md mx-auto"
            >
              Deine Zahlung wurde erfolgreich verarbeitet. Du hast jetzt Zugriff auf alle Premium-Features.
            </motion.p>

            {/* Session ID */}
            {sessionId && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="bg-gray-50 rounded-lg p-4 mb-8 text-sm text-gray-500"
              >
                <p>Session-ID: {sessionId.substring(0, 20)}...</p>
              </motion.div>
            )}

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button
                size="lg"
                onClick={() => navigate(appId ? createPageUrl('Home') : '/')}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
              >
                Zur App
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>

              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate(createPageUrl('Billing'))}
              >
                <Settings className="w-4 h-4 mr-2" />
                Abo-Einstellungen
              </Button>
            </motion.div>

            {/* Footer Note */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-sm text-gray-500 mt-8"
            >
              Du erhältst in Kürze eine Bestätigungs-Email mit allen Details.
            </motion.p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}