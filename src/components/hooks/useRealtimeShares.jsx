import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/components/services/supabaseClient';

/**
 * Hook für Real-time Share-Updates
 * Subscribed zu document_shares Tabelle und updated UI live
 */
export function useRealtimeShares(documentId) {
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Lade initiale Shares
  const loadShares = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error: err } = await supabase
        .from('document_shares')
        .select('*')
        .eq('document_id', documentId)
        .order('shared_at', { ascending: false });

      if (err) throw err;
      setShares(data || []);
    } catch (err) {
      console.error('Error loading shares:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  // Initial load
  useEffect(() => {
    if (!documentId) return;
    loadShares();
  }, [documentId, loadShares]);

  // Realtime subscription
  useEffect(() => {
    if (!documentId) return;

    const subscription = supabase
      .from('document_shares')
      .on('*', (payload) => {
        if (payload.new?.document_id !== documentId) return;

        setShares((prev) => {
          if (payload.eventType === 'INSERT') {
            return [payload.new, ...prev];
          } else if (payload.eventType === 'UPDATE') {
            return prev.map((s) => (s.id === payload.new.id ? payload.new : s));
          } else if (payload.eventType === 'DELETE') {
            return prev.filter((s) => s.id !== payload.old.id);
          }
          return prev;
        });
      })
      .subscribe();

    return () => {
      subscription?.unsubscribe();
    };
  }, [documentId]);

  return { shares, loading, error, refetch: loadShares };
}

/**
 * Hook für User's Incoming Shares
 */
export function useIncomingShares() {
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadShares = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error: err } = await supabase
        .from('document_shares')
        .select('*')
        .eq('target_user_email', user.email)
        .order('shared_at', { ascending: false });

      if (err) throw err;
      setShares(data || []);
    } catch (err) {
      console.error('Error loading incoming shares:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShares();
  }, [loadShares]);

  // Realtime subscription
  useEffect(() => {
    const subscription = supabase
      .from('document_shares')
      .on('*', (payload) => {
        setShares((prev) => {
          if (payload.eventType === 'INSERT') {
            return [payload.new, ...prev];
          } else if (payload.eventType === 'UPDATE') {
            return prev.map((s) => (s.id === payload.new.id ? payload.new : s));
          } else if (payload.eventType === 'DELETE') {
            return prev.filter((s) => s.id !== payload.old.id);
          }
          return prev;
        });
      })
      .subscribe();

    return () => subscription?.unsubscribe();
  }, []);

  return { shares, loading, error, refetch: loadShares };
}