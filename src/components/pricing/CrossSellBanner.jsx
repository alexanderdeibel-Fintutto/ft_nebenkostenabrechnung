import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { usePricing } from './usePricing';

export default function CrossSellBanner({ appId, title, description, icon: Icon }) {
  const [dismissed, setDismissed] = useState(false);
  const { data: pricingList } = usePricing(appId);

  const pricing = pricingList && pricingList.length > 0 ? pricingList[0] : null;

  if (dismissed || !pricing) return null;

  const price = pricing.monthly_price
    ? `ab €${pricing.monthly_price.toFixed(2)}/Monat`
    : 'Kostenlos';

  return (
    <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200 mb-6">
      <div className="p-6 flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1">
          {Icon && <Icon className="w-6 h-6 text-purple-600 flex-shrink-0 mt-1" />}
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
            <p className="text-sm text-gray-600 mb-3">{description}</p>
            <div className="text-sm font-medium text-purple-600">{price}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            variant="default"
            size="sm"
            onClick={() => window.location.href = `/pricing?app=${appId}`}
            className="bg-purple-600 hover:bg-purple-700"
          >
            Mehr Info
          </Button>
          <button
            onClick={() => setDismissed(true)}
            className="p-1 hover:bg-white/50 rounded-lg transition-colors"
            aria-label="Banner schließen"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>
    </Card>
  );
}