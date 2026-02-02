// FinTuttO - Supabase Access Control Service
// Prüft App-Zugang, Limits und Feature-Gates

import { base44 } from '@/api/base44Client';

/**
 * Prüft ob ein User Zugang zu einer App hat
 * @param {string} appId - z.B. 'vermietify', 'hausmeisterpro'
 * @returns {Promise<{hasAccess: boolean, accessType: string, limits: object, orgId: string|null}>}
 */
export async function getUserAppAccess(appId) {
  try {
    const response = await base44.functions.invoke('supabase', {
      action: 'getUserAppAccess',
      appId
    });
    
    if (response.data?.success) {
      return {
        hasAccess: response.data.has_access || false,
        accessType: response.data.access_type || 'free_tier', // 'own_subscription' | 'seat_allocation' | 'free_tier'
        limits: response.data.limits || {},
        orgId: response.data.org_id || null
      };
    }
    
    // Fallback für Free-Tier
    return {
      hasAccess: true,
      accessType: 'free_tier',
      limits: getDefaultLimits(appId),
      orgId: null
    };
  } catch (error) {
    console.error('getUserAppAccess error:', error);
    return {
      hasAccess: true,
      accessType: 'free_tier',
      limits: getDefaultLimits(appId),
      orgId: null
    };
  }
}

/**
 * Prüft ob ein User ein Limit überschritten hat
 * @param {string} appId 
 * @param {string} limitKey - z.B. 'objects', 'units', 'tasks_per_month'
 * @param {number} currentCount 
 * @returns {Promise<{allowed: boolean, remaining: number, limit: number}>}
 */
export async function checkLimit(appId, limitKey, currentCount) {
  try {
    const response = await base44.functions.invoke('supabase', {
      action: 'checkLimit',
      appId,
      limitKey,
      currentCount
    });
    
    if (response.data?.success) {
      return {
        allowed: response.data.allowed,
        remaining: response.data.remaining,
        limit: response.data.limit
      };
    }
    
    // Fallback
    const defaultLimits = getDefaultLimits(appId);
    const limit = defaultLimits[limitKey] || 0;
    const remaining = limit === -1 ? Infinity : Math.max(0, limit - currentCount);
    
    return {
      allowed: limit === -1 || currentCount < limit,
      remaining,
      limit
    };
  } catch (error) {
    console.error('checkLimit error:', error);
    return { allowed: true, remaining: Infinity, limit: -1 };
  }
}

/**
 * Holt die Standard-Limits für eine App (Free Tier)
 */
function getDefaultLimits(appId) {
  const limits = {
    vermietify: { objects: 1, units: 3, documents: 10, users: 1 },
    hausmeisterpro: { objects: 5, tasks_per_month: 20, photos_per_month: 50, users: 1 },
    mieterportal: { ai_queries: 0, documents: 5 },
    rechner: { calculations: -1, premium_modules: 0 },
    mietrecht: { queries_per_day: 5 }
  };
  
  return limits[appId] || {};
}

/**
 * Hook für React-Komponenten
 */
export function useAppAccess(appId) {
  const [access, setAccess] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    getUserAppAccess(appId).then(result => {
      setAccess(result);
      setLoading(false);
    });
  }, [appId]);

  return { access, loading };
}

// React import für den Hook
import React from 'react';

export default {
  getUserAppAccess,
  checkLimit,
  getDefaultLimits,
  useAppAccess
};