/**
 * Cache Manager für Performance Optimization
 * Reduziert Datenbank-Abfragen durch intelligentes Caching
 */

class CacheManager {
  constructor(ttlMinutes = 30) {
    this.cache = new Map();
    this.ttlMs = ttlMinutes * 60 * 1000;
  }

  /**
   * Set cache value
   */
  set(key, value, ttlOverride = null) {
    const ttl = ttlOverride || this.ttlMs;
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl
    });
  }

  /**
   * Get cache value (auto-invalidates if expired)
   */
  get(key) {
    const entry = this.cache.get(key);
    
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.value;
  }

  /**
   * Check if key exists and is valid
   */
  has(key) {
    return this.get(key) !== null;
  }

  /**
   * Clear specific key
   */
  clear(key) {
    this.cache.delete(key);
  }

  /**
   * Clear all cache
   */
  clearAll() {
    this.cache.clear();
  }

  /**
   * Get cache size
   */
  size() {
    return this.cache.size;
  }
}

// Global cache instances
export const documentCache = new CacheManager(30); // 30 minutes
export const shareCache = new CacheManager(15);    // 15 minutes
export const syncCache = new CacheManager(10);     // 10 minutes
export const contextCache = new CacheManager(60);  // 60 minutes

/**
 * Helper: Cache Wrapper für API Calls
 */
export async function getCachedOrFetch(cacheKey, fetchFn, cacheInstance = documentCache) {
  // Check cache first
  const cached = cacheInstance.get(cacheKey);
  if (cached) {
    console.log(`✓ Cache hit: ${cacheKey}`);
    return cached;
  }

  // Fetch if not cached
  const result = await fetchFn();
  
  // Store in cache
  cacheInstance.set(cacheKey, result);

  return result;
}

/**
 * Invalidate related caches
 */
export function invalidateDocumentCaches(documentId) {
  documentCache.clear(`doc-${documentId}`);
  shareCache.clear(`shares-${documentId}`);
  syncCache.clear(`syncs-${documentId}`);
}

/**
 * Invalidate user context cache
 */
export function invalidateUserContextCache(userEmail) {
  contextCache.clear(`context-${userEmail}`);
  contextCache.clear(`shares-${userEmail}`);
}

export default {
  documentCache,
  shareCache,
  syncCache,
  contextCache,
  getCachedOrFetch,
  invalidateDocumentCaches,
  invalidateUserContextCache
};