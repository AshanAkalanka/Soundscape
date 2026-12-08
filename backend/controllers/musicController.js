/**
 * musicController.js
 * ------------------
 * Handles all /api/music routes.
 *
 * Key changes vs. the original:
 *
 *  1. searchMusic — passes `type = 'track'` by default (one search.list call
 *     instead of three). Accepts an optional `?type=` query param so callers
 *     can still request artists/albums when needed.
 *  2. getCatalog  — uses a SINGLE "top hits music" search instead of five
 *     genre searches. Saves ~400 quota units per catalog request.
 *  3. Quota-exceeded errors produce a clean 429 response instead of a 500.
 *  4. Added GET /api/music/stats for real-time quota monitoring.
 */

const youtubeService = require('../services/youtubeService');

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Detect whether an error originated from YouTube quota exhaustion and set
 * an appropriate HTTP status code on `res` before passing to `next`.
 *
 * @param {Error}    err
 * @param {object}   res  - Express response
 * @param {Function} next - Express next
 */
const handleYouTubeError = (err, res, next) => {
  if (err.isQuotaExceeded || err.status === 429) {
    return res.status(429).json({
      message: err.message || 'YouTube API quota exceeded. Please try again later.',
      retryAfter: 'Quota resets daily at midnight Pacific Time (PT).',
    });
  }
  // For all other errors, delegate to the global error handler.
  next(err);
};

// ─── Controllers ─────────────────────────────────────────────────────────────

/**
 * @desc   Search for tracks (and optionally artists / albums)
 * @route  GET /api/music/search?q=<query>[&type=track,artist,album][&limit=20]
 * @access Private
 *
 * Query params:
 *   q      {string}  Required. Search term.
 *   type   {string}  Optional. Comma-separated list of 'track', 'artist',
 *                    'album'. Defaults to 'track'.
 *   limit  {number}  Optional. Max results per type. Defaults to 20.
 */
const searchMusic = async (req, res, next) => {
  try {
    const { q, type = 'track', limit } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({ message: 'Please provide a search query' });
    }

    const results = await youtubeService.search(
      q.trim(),
      type,
      Number(limit) || 20,
    );

    res.json(results);
  } catch (err) {
    handleYouTubeError(err, res, next);
  }
};

/**
 * @desc   Return a browsable music catalog
 * @route  GET /api/music/catalog
 * @access Private
 *
 * OPTIMISED: uses a single "top hits music" query instead of five genre
 * queries. Quota cost reduced from ~1 505 units to ~101 units per request.
 * The response is cached for 1 hour, making subsequent calls free.
 */
const getCatalog = async (req, res, next) => {
  try {
    // Search for the most watched music videos on YouTube
    const result = await youtubeService.search('official', 'track', 50, 'viewCount');

    // Keep the same response envelope as before so the frontend needs no changes.
    res.json({
      tracks: result.tracks,
      artists: { items: [] },
      albums: { items: [] },
    });
  } catch (err) {
    handleYouTubeError(err, res, next);
  }
};

/**
 * @desc   Get full details for a single track
 * @route  GET /api/music/track/:id
 * @access Private
 */
const getTrackDetails = async (req, res, next) => {
  try {
    const track = await youtubeService.getTrack(req.params.id);
    res.json(track);
  } catch (err) {
    handleYouTubeError(err, res, next);
  }
};

/**
 * @desc   Get full details for a single artist (YouTube channel)
 * @route  GET /api/music/artist/:id
 * @access Private
 */
const getArtistDetails = async (req, res, next) => {
  try {
    const artist = await youtubeService.getArtist(req.params.id);
    res.json(artist);
  } catch (err) {
    handleYouTubeError(err, res, next);
  }
};

/**
 * @desc   Get full details for a playlist / album including its tracks
 * @route  GET /api/music/album/:id
 * @access Private
 */
const getAlbumDetails = async (req, res, next) => {
  try {
    const album = await youtubeService.getAlbum(req.params.id);
    res.json(album);
  } catch (err) {
    handleYouTubeError(err, res, next);
  }
};

/**
 * @desc   Get new / recent music playlist releases
 * @route  GET /api/music/new-releases[?limit=20]
 * @access Private
 */
const getNewReleases = async (req, res, next) => {
  try {
    const releases = await youtubeService.getNewReleases(
      Number(req.query.limit) || 20,
    );
    res.json(releases);
  } catch (err) {
    handleYouTubeError(err, res, next);
  }
};

/**
 * @desc   Get track recommendations by genre(s)
 * @route  GET /api/music/recommendations?genres=pop,rock[&limit=20]
 * @access Private
 */
const getRecommendations = async (req, res, next) => {
  try {
    const { genres, limit } = req.query;

    if (!genres || !genres.trim()) {
      return res.status(400).json({ message: 'Please provide seed genres' });
    }

    const recommendations = await youtubeService.getRecommendations(
      genres.trim(),
      Number(limit) || 20,
    );

    res.json(recommendations);
  } catch (err) {
    handleYouTubeError(err, res, next);
  }
};

const getPopularMusic = async (req, res, next) => {
  try {
    res.json(await youtubeService.getPopularMusic(req.query.limit, req.query.language));
  } catch (err) {
    handleYouTubeError(err, res, next);
  }
};

/**
 * @desc   Get real-time YouTube search autocomplete suggestions
 * @route  GET /api/music/suggest?q=<query>
 * @access Public / Optional Protect
 */
const getSuggestions = async (req, res) => {
  const q = req.query.q?.trim() || '';
  if (!q) {
    return res.json({ query: '', suggestions: [] });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    const resp = await fetch(
      `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(q)}`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);
    const data = await resp.json();
    const rawSuggestions = Array.isArray(data?.[1]) ? data[1] : [];
    // Prioritize clean suggestions
    const suggestions = rawSuggestions.slice(0, 7);
    return res.json({ query: q, suggestions });
  } catch (err) {
    return res.json({ query: q, suggestions: [] });
  }
};

/**
 * @desc   Return YouTube API usage statistics and cache metrics
 * @route  GET /api/music/stats
 * @access Private
 *
 * Useful for monitoring quota consumption in real time.
 * Response example:
 * {
 *   "cache": { "entries": 12, "inflight": 0, "ttlMs": 3600000 },
 *   "apiUsage": {
 *     "estimatedDailyQuota": 302,
 *     "totalCalls": 8,
 *     "cacheHits": 5,
 *     "cacheMisses": 3,
 *     "errors": 0,
 *     "entries": [ ... ]
 *   }
 * }
 */
const getStats = async (req, res, next) => {
  try {
    const stats = youtubeService.getStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  searchMusic,
  getCatalog,
  getTrackDetails,
  getArtistDetails,
  getAlbumDetails,
  getNewReleases,
  getRecommendations,
  getPopularMusic,
  getSuggestions,
  getStats,
};

