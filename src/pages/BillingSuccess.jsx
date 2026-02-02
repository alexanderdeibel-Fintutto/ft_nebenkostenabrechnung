import React, { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Home, BarChart3 } from 'lucide-react';
import { createPageUrl } from '@/utils';
import confetti from 'canvas-confetti';

export default function BillingSuccess() {
  useEffect(() => {
    // Confetti animation
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Card className="border-green-200">
          <CardContent className="p-8 text-center space-y-6">
            <div className="flex justify-center">
              <CheckCircle className="w-16 h-16 text-green-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold mb-2">Erfolgreich!</h1>
              <p className="text-gray-600">
                Dein Upgrade ist abgeschlossen. Du hast jetzt Zugang zu allen Premium Features.
              </p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg space-y-2 text-left">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span>✅ Unbegrenzte Abrechnungen</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span>✅ AI Cost Allocation</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span>✅ Vermietify Sync & API Access</span>
              </div>
            </div>

            <div className="space-y-2">
              <Button
                onClick={() => window.location.href = createPageUrl('Dashboard')}
                className="w-full"
              >
                <Home className="w-4 h-4 mr-2" />
                Zum Dashboard
              </Button>
              <Button
                onClick={() => window.location.href = createPageUrl('Nebenkostenabrechnung')}
                variant="outline"
                className="w-full"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Neue Abrechnung starten
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}