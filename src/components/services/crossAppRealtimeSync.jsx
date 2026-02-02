/**
 * Realtime-Subscriptions für Cross-App Synchronisierung
 * Nutzt Supabase Realtime für Live-Updates
 */

import { base44 } from '@/api/base44Client';

let subscriptions = {};

/**
 * Subscribe zu Sync-Status Updates
 */
export function subscribeToSyncStatus(syncId, callback) {
  if (subscriptions[syncId]) {
    return subscriptions[syncId];
  }

  try {
    const channel = base44.asServiceRole.supabase
      .channel(`sync-${syncId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'document_syncs',
          filter: `id=eq.${syncId}`
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();

    subscriptions[syncId] = channel;
    return channel;
  } catch (error) {
    console.error('Subscribe to sync status error:', error);
    return null;
  }
}

/**
 * Subscribe zu Shares für einen Document
 */
export function subscribeToDocumentShares(documentId, callback) {
  const key = `shares-${documentId}`;

  if (subscriptions[key]) {
    return subscriptions[key];
  }

  try {
    const channel = base44.asServiceRole.supabase
      .channel(key)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'document_shares',
          filter: `document_id=eq.${documentId}`
        },
        (payload) => {
          callback({
            event: payload.eventType,
            data: payload.new || payload.old
          });
        }
      )
      .subscribe();

    subscriptions[key] = channel;
    return channel;
  } catch (error) {
    console.error('Subscribe to document shares error:', error);
    return null;
  }
}

/**
 * Subscribe zu Activity-Feed
 */
export function subscribeToActivities(userEmail, callback) {
  const key = `activities-${userEmail}`;

  if (subscriptions[key]) {
    return subscriptions[key];
  }

  try {
    const channel = base44.asServiceRole.supabase
      .channel(key)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'cross_app_activities',
          filter: `user_email=eq.${userEmail}`
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();

    subscriptions[key] = channel;
    return channel;
  } catch (error) {
    console.error('Subscribe to activities error:', error);
    return null;
  }
}

/**
 * Unsubscribe
 */
export function unsubscribe(key) {
  if (subscriptions[key]) {
    base44.asServiceRole.supabase.removeChannel(subscriptions[key]);
    delete subscriptions[key];
  }
}

/**
 * Cleanup all subscriptions
 */
export function unsubscribeAll() {
  Object.keys(subscriptions).forEach(key => unsubscribe(key));
  subscriptions = {};
}

export default {
  subscribeToSyncStatus,
  subscribeToDocumentShares,
  subscribeToActivities,
  unsubscribe,
  unsubscribeAll
};