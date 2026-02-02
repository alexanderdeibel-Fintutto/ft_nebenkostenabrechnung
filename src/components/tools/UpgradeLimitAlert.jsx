import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';
import { usePremiumAccess } from '@/components/hooks/usePremiumAccess';

export default function UpgradeLimitAlert({ limitName, featureName, onUpgrade }) {
  const { getLimitPercent, limits, usage, isPremium } = usePremiumAccess();

  if (isPremium) return null;

  const percent = getLimitPercent(limitName);
  const isNearLimit = percent > 80;
  const isAtLimit = percent >= 100;

  if (!isNearLimit && !isAtLimit) return null;

  return (
    <Alert className={isAtLimit ? 'border-red-300 bg-red-50' : 'border-yellow-300 bg-yellow-50'}>
      <AlertTriangle className={`w-4 h-4 ${isAtLimit ? 'text-red-600' : 'text-yellow-600'}`} />
      <AlertDescription className={isAtLimit ? 'text-red-800' : 'text-yellow-800'}>
        <div className="flex items-center justify-between">
          <span>
            {isAtLimit
              ? `Limit für ${featureName} erreicht (${usage[limitName]}/${limits[limitName]})`
              : `Du näherts dich dem Limit für ${featureName} (${usage[limitName]}/${limits[limitName]})`}
          </span>
          <Button size="sm" onClick={onUpgrade}>
            Upgrade
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}