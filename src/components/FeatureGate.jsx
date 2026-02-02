import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Lock, Zap, ArrowRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import useSubscription from './useSubscription';
import { TIER_CONFIG } from './config/appConfig';

/**
 * FeatureGate - Wrapper für Premium-Features
 * Zeigt entweder das Feature oder einen Upgrade-Hinweis
 */
export default function FeatureGate({ 
  children, 
  requiredTier = 'starter',
  featureName = 'Diese Funktion',
  showTeaser = true,
  compact = false
}) {
  const { tier } = useSubscription();
  
  // Tier-Hierarchie
  const tierOrder = ['free', 'starter', 'basic', 'pro', 'business', 'enterprise'];
  const currentTierIndex = tierOrder.indexOf(tier);
  const requiredTierIndex = tierOrder.indexOf(requiredTier);
  
  const hasAccess = currentTierIndex >= requiredTierIndex;

  if (hasAccess) {
    return <>{children}</>;
  }

  if (!showTeaser) {
    return null;
  }

  const requiredTierConfig = TIER_CONFIG[requiredTier];

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg text-sm text-gray-500">
        <Lock className="w-3.5 h-3.5" />
        <span>{requiredTierConfig.name}</span>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Blurred Preview */}
      <div className="blur-sm pointer-events-none opacity-50">
        {children}
      </div>
      
      {/* Overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-lg">
        <div className="text-center p-6 max-w-sm">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Star className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">
            {featureName}
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Diese Funktion ist ab dem <span className={`font-medium ${requiredTierConfig.color.replace('bg-', 'text-').replace('-100', '-600')}`}>{requiredTierConfig.name}</span> Plan verfügbar.
          </p>
          <Link to={createPageUrl('Billing')}>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
              <Zap className="w-4 h-4 mr-2" />
              Upgrade
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * FeatureBadge - Zeigt Premium-Badge für gesperrte Features
 */
export function FeatureBadge({ requiredTier = 'starter' }) {
  const { tier } = useSubscription();
  const tierOrder = ['free', 'starter', 'basic', 'pro', 'business', 'enterprise'];
  const hasAccess = tierOrder.indexOf(tier) >= tierOrder.indexOf(requiredTier);
  
  if (hasAccess) return null;
  
  const tierConfig = TIER_CONFIG[requiredTier];
  
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${tierConfig.color}`}>
      <Lock className="w-3 h-3" />
      {tierConfig.name}
    </span>
  );
}

/**
 * useFeatureAccess - Hook zum Prüfen von Feature-Zugang
 */
export function useFeatureAccess(requiredTier = 'starter') {
  const { tier } = useSubscription();
  const tierOrder = ['free', 'starter', 'basic', 'pro', 'business', 'enterprise'];
  
  return {
    hasAccess: tierOrder.indexOf(tier) >= tierOrder.indexOf(requiredTier),
    currentTier: tier,
    requiredTier
  };
}