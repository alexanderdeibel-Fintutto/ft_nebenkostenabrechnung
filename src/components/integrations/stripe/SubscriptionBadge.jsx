import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Zap, Check, Sparkles, Crown, Building, Star } from 'lucide-react';
import { useSubscription } from './hooks';

const tierConfig = {
  free: { 
    label: 'Free', 
    color: 'bg-gray-100 text-gray-700 border-gray-200',
    icon: null 
  },
  starter: { 
    label: 'Starter', 
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    icon: Zap 
  },
  basic: { 
    label: 'Basic', 
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    icon: Check 
  },
  pro: { 
    label: 'Pro', 
    color: 'bg-purple-100 text-purple-700 border-purple-200',
    icon: Sparkles 
  },
  premium: { 
    label: 'Premium', 
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    icon: Crown 
  },
  business: { 
    label: 'Business', 
    color: 'bg-gray-100 text-gray-700 border-gray-300',
    icon: Building 
  },
  bundle: { 
    label: 'Bundle', 
    color: 'bg-gradient-to-r from-orange-100 to-red-100 text-orange-700 border-orange-200',
    icon: Star 
  }
};

export default function SubscriptionBadge({ showIcon = true, className = "", onClick = null }) {
  const { tier, hasBundle, loading } = useSubscription();

  if (loading) {
    return (
      <Badge variant="outline" className="animate-pulse bg-gray-100">
        Laden...
      </Badge>
    );
  }

  const currentTier = hasBundle ? 'bundle' : (tier || 'free');
  const config = tierConfig[currentTier] || tierConfig.free;
  const Icon = config.icon;

  return (
    <Badge 
      variant="outline" 
      className={`${config.color} ${className} ${onClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
      onClick={onClick}
    >
      {showIcon && Icon && <Icon className="w-3 h-3 mr-1" />}
      {config.label}
    </Badge>
  );
}