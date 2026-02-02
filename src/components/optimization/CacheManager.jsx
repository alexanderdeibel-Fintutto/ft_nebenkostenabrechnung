import { useQuery, useQueryClient } from '@tanstack/react-query';

class CacheManager {
  constructor() {
    this.cache = new Map();
    this.ttl = 5 * 60 * 1000; // 5 minutes default
  }

  set(key, value, ttl = this.ttl) {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl
    });
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }

  clear(pattern) {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }

  has(key) {
    return this.get(key) !== null;
  }
}

export const cacheManager = new CacheManager();

// React Query cache utilities
export function useCachedQuery(key, queryFn, options = {}) {
  const queryClient = useQueryClient();
  
  return useQuery({
    queryKey: key,
    queryFn: async () => {
      const cacheKey = Array.isArray(key) ? key.join(':') : key;
      const cached = cacheManager.get(cacheKey);
      
      if (cached) {
        return cached;
      }
      
      const result = await queryFn();
      cacheManager.set(cacheKey, result, options.cacheTtl);
      return result;
    },
    staleTime: options.staleTime || 5 * 60 * 1000,
    cacheTime: options.cacheTime || 10 * 60 * 1000,
    ...options
  });
}

export function invalidateCache(pattern) {
  cacheManager.clear(pattern);
}