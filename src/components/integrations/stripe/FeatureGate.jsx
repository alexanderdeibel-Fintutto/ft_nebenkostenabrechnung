import React, { useState } from 'react';
import { useFeatureAccess } from './hooks';
import { Button } from '@/components/ui/button';
import { Lock } from 'lucide-react';
import UpgradeModal from './UpgradeModal';

export default function FeatureGate({ 
  children, 
  requiredTier = "pro", 
  appId, 
  feature = "diese Funktion", 
  showLockIcon = true,
  fallback = null,
  highlightTier = null 
}) {
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { hasAccess, loading, currentTier } = useFeatureAccess(requiredTier, appId);

  if (loading) {
    return (
      <div className="animate-pulse bg-gray-100 rounded-lg p-8">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    );
  }

  if (hasAccess) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <>
      <div className="relative">
        <div className="filter blur-sm pointer-events-none select-none">
          {children}
        </div>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm rounded-lg">
          {showLockIcon && (
            <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
          )}
          
          <h3 className="text-xl font-semibold text-gray-900 mb-2 text-center">
            Premium-Feature
          </h3>
          
          <p className="text-gray-600 mb-4 text-center max-w-md">
            {feature} erfordert einen <span className="font-semibold capitalize">{requiredTier}</span>-Plan
          </p>
          
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <span>Aktueller Plan:</span>
            <span className="font-semibold capitalize">{currentTier}</span>
          </div>
          
          <Button
            onClick={() => setShowUpgrade(true)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            Jetzt upgraden
          </Button>
        </div>
      </div>

      <UpgradeModal
        isOpen={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        appId={appId}
        highlightTier={highlightTier || requiredTier}
      />
    </>
  );
}