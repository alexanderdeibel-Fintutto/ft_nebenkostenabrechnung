import { useEffect, useState, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

export function useRealTimeSync(entity, filter = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe;

    const subscribe = async () => {
      try {
        // Initial load
        const initialData = await base44.entities[entity].filter(filter, '-updated_date');
        setData(initialData);
        setLoading(false);

        // Subscribe to real-time updates
        unsubscribe = base44.entities[entity].subscribe((event) => {
          setData(prev => {
            if (event.type === 'create') {
              return [event.data, ...prev];
            } else if (event.type === 'update') {
              return prev.map(item => item.id === event.id ? event.data : item);
            } else if (event.type === 'delete') {
              return prev.filter(item => item.id !== event.id);
            }
            return prev;
          });
        });
      } catch (err) {
        console.error(`Real-time sync error for ${entity}:`, err);
        setLoading(false);
      }
    };

    subscribe();
    return () => unsubscribe?.();
  }, [entity, filter]);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const updated = await base44.entities[entity].filter(filter, '-updated_date');
      setData(updated);
    } finally {
      setLoading(false);
    }
  }, [entity, filter]);

  return { data, loading, refresh };
}