/**
 * youtubeCache.js
 * ---------------
 * A lightweight, in-memory TTL cache with in-flight de-duplication for
 * YouTube API responses.
 *
 * - Results are evicted after `ttlMs` milliseconds (default: 1 hour).
 * - If two callers request the same key concurrently, only ONE upstream
 *   request is made; both callers await the same Promise.
 * - Periodic sweeping removes stale entries to prevent unbounded growth.
 */

const DEFAULT_TTL_MS = 60 * 60 * 1_000; // 1 hour
const SWEEP_INTERVAL_MS = 10 * 60 * 1_000; // sweep every 10 minutes

class YouTubeCache {
  constructor(ttlMs = DEFAULT_TTL_MS) {
    this.ttlMs = ttlMs;
    /** @type {Map<string, { value: any, expiresAt: number }>} */
    this.store = new Map();
    /** @type {Map<string, Promise<any>>} pending in-flight requests */
    this.inflight = new Map();

    // Periodically sweep stale entries so memory doesn't grow unbounded.
    this._sweepTimer = setInterval(() => this._sweep(), SWEEP_INTERVAL_MS);
    // Allow Node.js to exit even if this timer is active.
    if (this._sweepTimer.unref) this._sweepTimer.unref();
  }

  /**
   * Return cached value for `key`, or `undefined` if missing / expired.
   * @param {string} key
   */
  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  /**
   * Store `value` under `key` with the configured TTL.
   * @param {string} key
   * @param {any} value
   */
  set(key, value) {
    this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }

  /**
   * Execute `fetchFn` exactly once for concurrent callers sharing `key`.
   * The result is cached on success; on failure the in-flight entry is
   * removed so the next caller can retry.
   *
   * @param {string} key   - Cache / de-dup key
   * @param {() => Promise<any>} fetchFn - Async function that performs the actual request
   * @returns {Promise<any>}
   */
  async getOrFetch(key, fetchFn) {
    // 1. Return from cache if fresh.
    const cached = this.get(key);
    if (cached !== undefined) return cached;

    // 2. If an identical request is already in-flight, share its Promise.
    if (this.inflight.has(key)) return this.inflight.get(key);

    // 3. No cached value and no in-flight request — start a new one.
    const promise = fetchFn()
      .then((result) => {
        this.set(key, result);
        return result;
      })
      .finally(() => {
        this.inflight.delete(key);
      });

    this.inflight.set(key, promise);
    return promise;
  }

  /** Remove all entries whose TTL has expired. */
  _sweep() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) this.store.delete(key);
    }
  }

  /** Return cache statistics useful for monitoring. */
  stats() {
    return {
      entries: this.store.size,
      inflight: this.inflight.size,
      ttlMs: this.ttlMs,
    };
  }
}

// Export a singleton instance shared across the entire process.
module.exports = new YouTubeCache();
