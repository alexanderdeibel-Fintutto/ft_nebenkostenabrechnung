import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import useAuth from './useAuth';
import { TIER_CONFIG } from './config/appConfig';

export default function useSubscription() {
    const { user } = useAuth();
    const [subscription, setSubscription] = useState(null);
    const [tier, setTier] = useState('free');
    const [limits, setLimits] = useState(TIER_CONFIG.free.limits);
    const [loading, setLoading] = useState(true);
    const [customerId, setCustomerId] = useState(null);

    useEffect(() => {
        if (user) {
            fetchSubscription();
        } else {
            setLoading(false);
        }
    }, [user]);

    const fetchSubscription = async () => {
       try {
           // User hat selected_plan → nutze diesen
           const userTier = user?.selected_plan || 'free';
           setTier(userTier);
           setLimits(TIER_CONFIG[userTier]?.limits || TIER_CONFIG.free.limits);
       } catch (error) {
           console.error('Failed to fetch subscription:', error);
           setTier('free');
           setLimits(TIER_CONFIG.free.limits);
       } finally {
           setLoading(false);
       }
    };

    const createCheckout = async (priceId) => {
        const { data } = await base44.functions.invoke('billing', {
            action: 'createCheckoutSession',
            email: user.email,
            priceId,
            successUrl: window.location.origin + '/billing?success=true',
            cancelUrl: window.location.origin + '/billing?canceled=true'
        });

        if (data.success) {
            window.location.href = data.url;
        }
        return data;
    };

    const manageSubscription = async () => {
        if (!customerId) {
            console.error('No customer ID available');
            return;
        }
        
        const { data } = await base44.functions.invoke('billing', {
            action: 'createPortalSession',
            customerId,
            successUrl: window.location.origin + '/billing'
        });

        if (data.success) {
            window.location.href = data.url;
        }
    };

    const cancelSubscription = async () => {
        if (!subscription?.id) return;

        const { data } = await base44.functions.invoke('billing', {
            action: 'cancelSubscription',
            subscriptionId: subscription.id
        });

        if (data.success) {
            await fetchSubscription();
        }
        return data;
    };

    // Check if user is within limit
    const checkLimit = (limitKey, currentCount) => {
        const limit = limits[limitKey];
        if (limit === -1) return { allowed: true, remaining: Infinity };
        const remaining = limit - currentCount;
        return { allowed: remaining > 0, remaining: Math.max(0, remaining) };
    };

    return {
        subscription,
        tier,
        limits,
        loading,
        customerId,
        createCheckout,
        manageSubscription,
        cancelSubscription,
        checkLimit,
        refetch: fetchSubscription
    };
}