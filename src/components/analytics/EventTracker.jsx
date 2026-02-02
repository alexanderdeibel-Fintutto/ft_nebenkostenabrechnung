import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export function useEventTracking(eventName, properties = {}) {
  useEffect(() => {
    const trackEvent = async () => {
      try {
        await base44.functions.invoke('trackAnalyticsEvent', {
          eventName,
          properties
        });
      } catch (err) {
        console.error('Event tracking failed:', err);
      }
    };

    trackEvent();
  }, [eventName, JSON.stringify(properties)]);
}

export function trackEvent(eventName, properties = {}) {
  return base44.functions.invoke('trackAnalyticsEvent', {
    eventName,
    properties
  }).catch(err => console.error('Event tracking failed:', err));
}

export const ANALYTICS_EVENTS = {
  // Calculator events
  CALCULATOR_OPENED: 'calculator_opened',
  QUICK_CHECK_SUBMITTED: 'quick_check_submitted',
  DETAILED_WIZARD_STARTED: 'detailed_wizard_started',
  CALCULATION_COMPLETED: 'calculation_completed',
  RESULT_EXPORTED: 'result_exported',

  // Premium events
  PREMIUM_FEATURE_VIEWED: 'premium_feature_viewed',
  UPGRADE_MODAL_SHOWN: 'upgrade_modal_shown',
  PURCHASE_INITIATED: 'purchase_initiated',
  PURCHASE_COMPLETED: 'purchase_completed',
  SUBSCRIPTION_UPGRADED: 'subscription_upgraded',

  // Marketplace events
  TEMPLATE_DOWNLOADED: 'template_downloaded',
  TEMPLATE_PUBLISHED: 'template_published',
  MARKETPLACE_VIEWED: 'marketplace_viewed',

  // Collaboration events
  SCENARIO_SHARED: 'scenario_shared',
  COMMENT_ADDED: 'comment_added',

  // Admin events
  AUDIT_LOG_ACCESSED: 'audit_log_accessed',
  USER_MANAGEMENT_ACCESSED: 'user_management_accessed'
};