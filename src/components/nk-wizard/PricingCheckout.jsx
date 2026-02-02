import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import NKPricingGate from '@/components/pricing/NKPricingGate';

/**
 * Checkout-Modal für die NK-Wizard-Schritte
 * Wird in Step7 & Step8 injiziert für Premium-Features
 */
export default function PricingCheckout({ 
  feature, // 'pdf_export', 'email_send', 'letter_send'
  onCheckoutComplete,
  children
}) {
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const featureInfo = {
    pdf_export: {
      title: 'PDF-Export',
      description: 'Generiere professionelle PDF-Abrechnungen',
      required_plan: 'NK Pro'
    },
    email_send: {
      title: 'Email-Versand',
      description: 'Versende Abrechnungen direkt per Email',
      required_plan: 'NK Pro'
    },
    letter_send: {
      title: 'Briefversand',
      description: 'Versende per Post mit LetterXpress',
      required_plan: 'NK Briefversand'
    }
  };

  const info = featureInfo[feature] || {
    title: 'Premium Feature',
    description: 'Dieses Feature benötigt ein Upgrade',
    required_plan: 'Premium'
  };

  const handleCheckout = async () => {
    try {
      setIsCheckingOut(true);
      // Redirect to pricing
      window.location.href = '/pages/NKPricing';
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <NKPricingGate 
      feature={feature}
      fallback={
        <Card className="border-blue-300 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Lock className="w-5 h-5 text-blue-600" />
              {info.title} - Premium-Feature
            </CardTitle>
            <CardDescription>{info.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900">Erforderlicher Plan:</span>
                  <Badge className="bg-purple-600">{info.required_plan}</Badge>
                </div>
                <p className="text-sm text-gray-600">
                  Upgrade jetzt um diese Funktion freizuschalten
                </p>
              </div>
              <Button 
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                {isCheckingOut ? 'Lädt...' : 'Jetzt upgraden'}
              </Button>
            </div>
          </CardContent>
        </Card>
      }
    >
      {children}
    </NKPricingGate>
  );
}