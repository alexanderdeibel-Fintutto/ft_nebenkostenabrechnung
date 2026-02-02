import { useEffect, useRef, useCallback } from 'react';

const CACHE_DURATION = 5 * 60 * 1000; // 5 Minuten

export function useQueryCache(queryKey, queryFn, options = {}) {
  const cacheRef = useRef({});
  
  const getCachedData = useCallback(async () => {
    const cached = cacheRef.current[queryKey];
    
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }
    
    const data = await queryFn();
    cacheRef.current[queryKey] = {
      data,
      timestamp: Date.now()
    };
    
    return data;
  }, [queryKey, queryFn]);

  const invalidateCache = useCallback(() => {
    delete cacheRef.current[queryKey];
  }, [queryKey]);

  return { getCachedData, invalidateCache };
}