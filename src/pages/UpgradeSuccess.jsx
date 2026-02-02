import React, { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Home, BarChart3 } from 'lucide-react';
import { createPageUrl } from '@/utils';
import confetti from 'canvas-confetti';

export default function UpgradeSuccess() {
  useEffect(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });

    // Mark user as premium
    const user = localStorage.getItem('current_user_email');
    if (user) {
      localStorage.setItem(`premium_${user}`, 'true');
    }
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
              <h1 className="text-2xl font-bold mb-2">🎉 Willkommen im Premium!</h1>
              <p className="text-gray-600">
                Dein Upgrade ist abgeschlossen. Alle Premium Features sind sofort verfügbar.
              </p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg space-y-2 text-left text-sm">
              <div>✅ Unbegrenzte Abrechnungen</div>
              <div>✅ AI-gestützte Kostenverteilung</div>
              <div>✅ Batch-Operationen</div>
              <div>✅ Vermietify & API Integration</div>
              <div>✅ Erweiterte Analytics</div>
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
                Neue Abrechnung
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}