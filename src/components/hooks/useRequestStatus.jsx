import { useState, useCallback } from 'react';

export function useRequestStatus() {
  const [requests, setRequests] = useState(new Map());

  const trackRequest = useCallback((requestId, promise) => {
    setRequests(prev => new Map(prev).set(requestId, {
      status: 'pending',
      startTime: Date.now()
    }));

    return promise
      .then(result => {
        setRequests(prev => {
          const map = new Map(prev);
          map.set(requestId, { status: 'success', duration: Date.now() - map.get(requestId).startTime });
          return map;
        });
        return result;
      })
      .catch(error => {
        setRequests(prev => {
          const map = new Map(prev);
          map.set(requestId, { status: 'error', error, duration: Date.now() - map.get(requestId).startTime });
          return map;
        });
        throw error;
      });
  }, []);

  const getStatus = useCallback((requestId) => {
    return requests.get(requestId) || { status: 'idle' };
  }, [requests]);

  const clearStatus = useCallback((requestId) => {
    setRequests(prev => {
      const map = new Map(prev);
      map.delete(requestId);
      return map;
    });
  }, []);

  const isLoading = useCallback((requestId) => {
    const status = requests.get(requestId);
    return status?.status === 'pending';
  }, [requests]);

  return { trackRequest, getStatus, clearStatus, isLoading };
}