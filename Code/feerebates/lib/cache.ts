// Simple in-memory cache for API responses
// Reduces redundant API calls and improves perceived performance

interface CacheEntry<T> {
    data: T;
    timestamp: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

// Default TTL: 30 seconds
const DEFAULT_TTL = 30 * 1000;

// Cache TTL per endpoint type
const CACHE_TTLS: Record<string, number> = {
    'dashboard': 30000,      // 30s - dashboard data changes frequently
    'profile': 60000,        // 60s - profile rarely changes
    'exchanges': 300000,     // 5min - exchanges list is static
    'connections': 30000,    // 30s - user connections
    'wallet': 30000,         // 30s - wallet balance
    'referrals': 60000,      // 60s - referral data
};

export function getCacheKey(endpoint: string, params?: Record<string, unknown>): string {
    if (params && Object.keys(params).length > 0) {
        return `${endpoint}:${JSON.stringify(params)}`;
    }
    return endpoint;
}

export function getCached<T>(key: string): T | null {
    const entry = cache.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;

    // Determine TTL based on endpoint
    const endpoint = key.split(':')[0];
    const ttl = CACHE_TTLS[endpoint] || DEFAULT_TTL;

    if (Date.now() - entry.timestamp > ttl) {
        cache.delete(key);
        return null;
    }

    return entry.data;
}

export function setCache<T>(key: string, data: T): void {
    cache.set(key, { data, timestamp: Date.now() });
}

export function invalidateCache(keyPattern?: string): void {
    if (!keyPattern) {
        cache.clear();
        return;
    }

    // Invalidate all keys matching pattern
    for (const key of cache.keys()) {
        if (key.startsWith(keyPattern)) {
            cache.delete(key);
        }
    }
}

// Stale-while-revalidate pattern helper
export async function fetchWithCache<T>(
    key: string,
    fetcher: () => Promise<T>,
    forceRefresh = false
): Promise<{ data: T; fromCache: boolean }> {
    // Return cached data if available and not forcing refresh
    if (!forceRefresh) {
        const cached = getCached<T>(key);
        if (cached !== null) {
            return { data: cached, fromCache: true };
        }
    }

    // Fetch fresh data
    const data = await fetcher();
    setCache(key, data);
    return { data, fromCache: false };
}

// Export cache stats for debugging
export function getCacheStats(): { size: number; keys: string[] } {
    return {
        size: cache.size,
        keys: Array.from(cache.keys())
    };
}
