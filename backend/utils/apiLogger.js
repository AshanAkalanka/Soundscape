/**
 * apiLogger.js
 * ------------
 * Lightweight request logger for YouTube Data API v3 calls.
 *
 * Each entry records:
 *   - timestamp   — ISO 8601
 *   - endpoint    — e.g. /search, /videos
 *   - cacheHit    — true when served from cache (no quota consumed)
 *   - quotaCost   — estimated quota units for the call (0 on cache hit)
 *   - durationMs  — wall-clock time of the upstream HTTP call (0 on cache hit)
 *   - status      — 'ok' | 'quota_exceeded' | 'error'
 *   - error       — error message when status !== 'ok'
 *
 * Quota cost estimates are based on the official YouTube Data API v3 docs:
 * https://developers.google.com/youtube/v3/determine_quota_cost
 *
 * Usage is printed to console and also accessible via `logger.summary()`.
 */

/** YouTube Data API v3 quota costs per endpoint (units per call). */
const QUOTA_COSTS = {
  '/search': 100,
  '/videos': 1,
  '/channels': 1,
  '/playlists': 1,
  '/playlistItems': 1,
};

class ApiLogger {
  constructor() {
    /** @type {Array<object>} Rolling log entries (last 500). */
    this.entries = [];
    this.MAX_ENTRIES = 500;
    this._dailyQuota = 0;
    this._dailyReset = this._todayMidnight();
  }

  /**
   * Record a YouTube API call (or a cache hit that avoided one).
   *
   * @param {object} opts
   * @param {string}  opts.endpoint   - API path, e.g. '/search'
   * @param {boolean} opts.cacheHit   - Was this served from cache?
   * @param {number}  opts.durationMs - How long the HTTP call took (0 if cached)
   * @param {'ok'|'quota_exceeded'|'error'} opts.status
   * @param {string}  [opts.error]    - Error message if status !== 'ok'
   */
  log({ endpoint, cacheHit = false, durationMs = 0, status = 'ok', error }) {
    this._rotateDailyCounterIfNeeded();

    const quotaCost = cacheHit ? 0 : (QUOTA_COSTS[endpoint] ?? 1);
    this._dailyQuota += quotaCost;

    const entry = {
      timestamp: new Date().toISOString(),
      endpoint,
      cacheHit,
      quotaCost,
      estimatedDailyQuota: this._dailyQuota,
      durationMs,
      status,
      ...(error ? { error } : {}),
    };

    this.entries.push(entry);
    if (this.entries.length > this.MAX_ENTRIES) this.entries.shift();

    // Pretty console output — colour-coded for readability
    const icon = cacheHit ? '📦' : status === 'ok' ? '🌐' : status === 'quota_exceeded' ? '🚫' : '⚠️';
    const costStr = cacheHit ? 'cache' : `${quotaCost} units`;
    const timeStr = cacheHit ? '' : ` | ${durationMs}ms`;

    console.log(
      `[YouTube API] ${icon} ${endpoint.padEnd(15)} | ${costStr.padEnd(10)}${timeStr}` +
        (error ? ` | ERROR: ${error}` : '') +
        ` | daily≈${this._dailyQuota}`,
    );
  }

  /**
   * Return a summary of API usage.
   * @returns {{ estimatedDailyQuota: number, totalCalls: number, cacheHits: number, errors: number, entries: Array }}
   */
  summary() {
    this._rotateDailyCounterIfNeeded();
    const cacheHits = this.entries.filter((e) => e.cacheHit).length;
    const errors = this.entries.filter((e) => e.status !== 'ok').length;
    return {
      estimatedDailyQuota: this._dailyQuota,
      totalCalls: this.entries.length,
      cacheHits,
      cacheMisses: this.entries.length - cacheHits,
      errors,
      entries: this.entries.slice(-50), // Return the most recent 50 entries
    };
  }

  _todayMidnight() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  _rotateDailyCounterIfNeeded() {
    if (Date.now() >= this._dailyReset + 86_400_000) {
      this._dailyQuota = 0;
      this._dailyReset = this._todayMidnight();
    }
  }
}

module.exports = new ApiLogger();
