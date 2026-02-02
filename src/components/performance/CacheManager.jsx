import { useEffect, useState, useCallback } from 'react';

const CACHE_PREFIX = 'fintutto_';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function useCache(key, fetcher, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cacheKey = `${CACHE_PREFIX}${key}`;

  useEffect(() => {
    const loadData = async () => {
      try {
        // Check cache first
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const { data: cachedData, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < (options.duration || CACHE_DURATION)) {
            setData(cachedData);
            setLoading(false);
            return;
          }
        }

        // Fetch fresh data
        const freshData = await fetcher();
        localStorage.setItem(cacheKey, JSON.stringify({
          data: freshData,
          timestamp: Date.now()
        }));
        setData(freshData);
      } catch (err) {
        console.error(`Cache fetch error for ${key}:`, err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [key, cacheKey, fetcher]);

  const invalidate = useCallback(() => {
    localStorage.removeItem(cacheKey);
  }, [cacheKey]);

  return { data, loading, error, invalidate };
}

export function clearCache(pattern = '') {
  const keys = Object.keys(localStorage);
  keys.forEach(key => {
    if (key.startsWith(CACHE_PREFIX) && (pattern === '' || key.includes(pattern))) {
      localStorage.removeItem(key);
    }
  });
}