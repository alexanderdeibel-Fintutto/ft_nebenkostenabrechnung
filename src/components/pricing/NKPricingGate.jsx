import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Lock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/components/services/supabaseClient';
import { createPageUrl } from '@/utils';

/**
 * Feature Gate für NK-App Premiumfunktionen
 * Prüft Benutzersub & blockt/verhindert bestimmte Features
 */
export default function NKPricingGate({ 
  feature, // 'pdf_export', 'email_send', 'letter_send', 'multi_property'
  children,
  fallback = null
}) {
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load user subscription
  const { data: subscription } = useQuery({
    queryKey: ['user-subscription'],
    queryFn: async () => {
      const user = await supabase.auth.getUser();
      if (!user?.data?.user) return null;

      const { data } = await supabase
        .from('subscriptions')
        .select('*, stripe_products(*)')
        .eq('user_id', user.data.user.id)
        .eq('status', 'active')
        .single();

      return data;
    }
  });

  // Feature access mapping
  const featureAccess = {
    pdf_export: ['NK Pro', 'Abrechnungs-Profi-Paket'],
    email_send: ['NK Pro', 'Abrechnungs-Profi-Paket'],
    letter_send: ['NK Briefversand', 'NK Einschreiben', 'Abrechnungs-Profi-Paket'],
    multi_property: ['Abrechnungs-Profi-Paket'],
    ai_allocation: ['NK Pro', 'Abrechnungs-Profi-Paket']
  };

  useEffect(() => {
    if (subscription) {
      const productName = subscription.stripe_products?.name;
      const allowed = featureAccess[feature] || [];
      setHasAccess(allowed.includes(productName));
    } else {
      setHasAccess(false);
    }
    setLoading(false);
  }, [subscription, feature]);

  if (loading) return children;

  if (!hasAccess) {
    return (
      fallback || (
        <Card className="border-amber-300 bg-amber-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Lock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-amber-900 mb-1">
                  Premium-Feature
                </h3>
                <p className="text-sm text-amber-800 mb-4">
                  Diese Funktion ist nur mit einem Premium-Plan verfügbar.
                </p>
                <Button 
                  size="sm"
                  onClick={() => window.location.href = createPageUrl('Pricing')}
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  Zum Pricing
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )
    );
  }

  return children;
}