import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export function usePremiumAccess() {
  const [isPremium, setIsPremium] = useState(false);
  const [features, setFeatures] = useState([]);
  const [usage, setUsage] = useState({});
  const [limits, setLimits] = useState({});
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const user = await base44.auth.me();
        
        // Check premium status via backend
        const response = await base44.functions.invoke('managePremiumAccess', {
          action: 'check',
          user_email: user.email
        });

        setIsPremium(response.is_premium);
        setSubscription(response.subscription);

        if (response.is_premium) {
          setFeatures([
            'multi_property',
            'bulk_contract_import',
            'ai_cost_allocation',
            'custom_cost_types',
            'meter_auto_import',
            'correction_mode',
            'detailed_analytics',
            'batch_operations',
            'vermietify_sync',
            'api_access'
          ]);

          setLimits({
            statements_per_month: 100,
            custom_cost_types: 50,
            api_calls_per_day: 1000
          });
        } else {
          setFeatures([]);
          setLimits({
            statements_per_month: 10,
            custom_cost_types: 5,
            api_calls_per_day: 100
          });
        }

        setUsage({
          statements_this_month: 8,
          custom_cost_types: 3,
          api_calls_today: 45
        });
      } catch (error) {
        console.error('Error checking premium access:', error);
        setIsPremium(false);
        setFeatures([]);
      } finally {
        setLoading(false);
      }
    };

    checkAccess();
  }, []);

  const hasFeature = (featureName) => {
    if (!isPremium) return false;
    return features.includes(featureName);
  };

  const isLimitReached = (limitName) => {
    return (usage[limitName] || 0) >= (limits[limitName] || Infinity);
  };

  const getLimitPercent = (limitName) => {
    const used = usage[limitName] || 0;
    const limit = limits[limitName] || 1;
    return Math.round((used / limit) * 100);
  };

  return {
    isPremium,
    features,
    usage,
    limits,
    loading,
    subscription,
    hasFeature,
    isLimitReached,
    getLimitPercent
  };
}