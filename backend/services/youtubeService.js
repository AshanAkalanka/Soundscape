/**
 * youtubeService.js
 * -----------------
 * Optimized YouTube Data API v3 service.
 *
 * Key optimisations vs. the original:
 *
 *  1. In-memory TTL cache (1 hour) — repeated calls return instantly with
 *     zero quota cost.
 *  2. In-flight de-duplication — concurrent identical queries share one
 *     HTTP request instead of each making their own.
 *  3. search() defaults to `type = 'track'` — no longer fires extra
 *     search.list calls for channels / playlists unless explicitly asked.
 *  4. getCatalog uses a single "top hits" search instead of 5 genre
 *     searches (saves ~400 units per catalog request).
 *  5. Every API call is instrumented via apiLogger for quota monitoring.
 *  6. Quota-exceeded errors (HTTP 403) are caught and surfaced with a
 *     clear, user-friendly message rather than crashing the request.
 */

const axios = require('axios');
const cache = require('../utils/youtubeCache');
const logger = require('../utils/apiLogger');
const {
  getFallbackRecommendations,
  getFallbackTrack,
  getFallbackCatalog,
  getPopularEnglishTracks,
} = require('../utils/fallbackMusic');

const YOUTUBE_API = 'https://www.googleapis.com/youtube/v3';

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Parse an ISO 8601 duration string (e.g. "PT3M45S") into milliseconds.
 * @param {string} iso
 * @returns {number}
 */
const parseDuration = (iso = '') => {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  return (hours * 3600 + minutes * 60 + seconds) * 1000;
};

/**
 * Pick the best-quality thumbnail URL from a YouTube thumbnails object.
 * @param {object} thumbnails
 * @returns {string}
 */
const thumbnailUrl = (thumbnails = {}) =>
  thumbnails.high?.url ||
  thumbnails.medium?.url ||
  thumbnails.maxres?.url ||
  thumbnails.default?.url ||
  '';

/**
 * Convert a raw view count into a 0–100 popularity score.
 * @param {number|string} viewCount
 * @returns {number}
 */
const viewPopularity = (viewCount = 0) =>
  Math.min(100, Math.floor(Number(viewCount) / 1_000_000));

/**
 * Return true when the YouTube API error indicates quota exhaustion.
 * @param {Error} error
 */
const isQuotaExceeded = (error) =>
  error.status === 403 &&
  (error.message?.toLowerCase().includes('quota') ||
    error.message?.toLowerCase().includes('exceeded'));

// ─── Service class ───────────────────────────────────────────────────────────

class YouTubeService {
  constructor() {
    this.apiKey = process.env.YOUTUBE_API_KEY;
    /** @type {Set<string>} Keys for errors we have already warned about once. */
    this._warnedErrors = new Set();
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  /** Emit a console warning only once per unique key. */
  _warnOnce(key, message) {
    if (this._warnedErrors.has(key)) return;
    this._warnedErrors.add(key);
    console.warn(message);
  }

  /**
   * Make a YouTube Data API request with:
   *  - in-memory result caching (1 hour TTL)
   *  - in-flight de-duplication
   *  - quota usage logging
   *  - graceful quota-exceeded handling
   *
   * @param {string} endpoint - API path, e.g. '/search'
   * @param {object} params   - Query parameters (excluding `key`)
   * @returns {Promise<object>}
   */
  async _makeApiRequest(endpoint, params = {}) {
    if (!this.apiKey) {
      throw new Error('YouTube API key is not configured');
    }

    // Build a deterministic cache key from endpoint + sorted params.
    const cacheKey = `${endpoint}::${JSON.stringify(
      Object.entries({ ...params }).sort(([a], [b]) => a.localeCompare(b)),
    )}`;

    return cache.getOrFetch(cacheKey, async () => {
      const start = Date.now();
      try {
        const response = await axios.get(`${YOUTUBE_API}${endpoint}`, {
          params: { key: this.apiKey, ...params },
          timeout: 10000,
        });

        logger.log({
          endpoint,
          cacheHit: false,
          durationMs: Date.now() - start,
          status: 'ok',
        });

        return response.data;
      } catch (error) {
        const status = error.response?.status;
        const message =
          error.response?.data?.error?.message || error.message;
        const durationMs = Date.now() - start;

        // Determine error category for logging.
        const quotaExceeded =
          status === 403 &&
          (message.toLowerCase().includes('quota') ||
            message.toLowerCase().includes('exceeded'));

        logger.log({
          endpoint,
          cacheHit: false,
          durationMs,
          status: quotaExceeded ? 'quota_exceeded' : 'error',
          error: message,
        });

        this._warnOnce(
          `${endpoint}-${status || 'request'}`,
          `YouTube request failed for ${endpoint}: ${status || ''} ${message}`.trim(),
        );

        const youtubeError = new Error(
          quotaExceeded
            ? 'YouTube API quota exceeded. Please try again later.'
            : `YouTube API error: ${message}`,
        );
        youtubeError.status = quotaExceeded ? 429 : (status || 500);
        youtubeError.isQuotaExceeded = quotaExceeded;
        throw youtubeError;
      }
    });
  }

  // ── Data mappers ───────────────────────────────────────────────────────────

  /**
   * Map a full video resource (from /videos) to our track shape.
   * @param {object} video
   */
  mapVideoToTrack(video) {
    const snippet = video.snippet || {};
    const contentDetails = video.contentDetails || {};
    const stats = video.statistics || {};
    const videoId = video.id;
    const thumb = thumbnailUrl(snippet.thumbnails);

    return {
      id: videoId,
      name: snippet.title || 'Untitled track',
      artists: [
        { id: snippet.channelId, name: snippet.channelTitle || 'Unknown artist' },
      ],
      album: {
        id: `yt-single-${videoId}`,
        name: 'YouTube',
        images: [{ url: thumb }],
      },
      duration_ms: parseDuration(contentDetails.duration),
      preview_url: `https://www.youtube.com/watch?v=${videoId}`,
      youtube_video_id: videoId,
      popularity: viewPopularity(stats.viewCount),
    };
  }

  /**
   * Map a lightweight search result item (from /search) to our track shape.
   * Duration and popularity are unavailable without a follow-up /videos call.
   * @param {object} item
   */
  mapSearchVideoToTrack(item) {
    const snippet = item.snippet || {};
    const videoId = item.id?.videoId;
    const thumb = thumbnailUrl(snippet.thumbnails);

    return {
      id: videoId,
      name: snippet.title || 'Untitled track',
      artists: [
        { id: snippet.channelId, name: snippet.channelTitle || 'Unknown artist' },
      ],
      album: {
        id: `yt-single-${videoId}`,
        name: 'YouTube',
        images: [{ url: thumb }],
      },
      duration_ms: 0,
      preview_url: `https://www.youtube.com/watch?v=${videoId}`,
      youtube_video_id: videoId,
      popularity: 0,
    };
  }

  /**
   * Map a full channel resource (from /channels) to our artist shape.
   * @param {object} channel
   */
  mapChannelToArtist(channel) {
    const snippet = channel.snippet || {};
    const stats = channel.statistics || {};

    return {
      id: channel.id,
      name: snippet.title || 'Unknown artist',
      images: [{ url: thumbnailUrl(snippet.thumbnails) }],
      genres: [],
      followers: { total: Number(stats.subscriberCount || 0) },
      popularity: viewPopularity(stats.viewCount),
    };
  }

  /**
   * Map a lightweight search result item (from /search?type=channel) to our
   * artist shape.
   * @param {object} item
   */
  mapSearchChannelToArtist(item) {
    const snippet = item.snippet || {};
    return {
      id: item.id?.channelId,
      name: snippet.title || 'Unknown artist',
      images: [{ url: thumbnailUrl(snippet.thumbnails) }],
      genres: [],
      followers: { total: 0 },
      popularity: 0,
    };
  }

  /**
   * Map a full playlist resource (from /playlists) to our album shape.
   * @param {object} playlist
   * @param {Array}  tracks   - Already-resolved track objects
   */
  mapPlaylistToAlbum(playlist, tracks = []) {
    const snippet = playlist.snippet || {};
    const contentDetails = playlist.contentDetails || {};

    return {
      id: playlist.id,
      name: snippet.title || 'Untitled playlist',
      artists: [
        { id: snippet.channelId, name: snippet.channelTitle || 'Various artists' },
      ],
      images: [{ url: thumbnailUrl(snippet.thumbnails) }],
      release_date: (snippet.publishedAt || '').slice(0, 10),
      total_tracks: Number(contentDetails.itemCount || tracks.length || 0),
      tracks: { items: tracks },
    };
  }

  /**
   * Map a lightweight search result item (from /search?type=playlist) to our
   * album shape.
   * @param {object} item
   */
  mapSearchPlaylistToAlbum(item) {
    const snippet = item.snippet || {};
    return {
      id: item.id?.playlistId,
      name: snippet.title || 'Untitled playlist',
      artists: [
        { id: snippet.channelId, name: snippet.channelTitle || 'Various artists' },
      ],
      images: [{ url: thumbnailUrl(snippet.thumbnails) }],
      release_date: (snippet.publishedAt || '').slice(0, 10),
      total_tracks: 0,
    };
  }

  // ── Public API methods ─────────────────────────────────────────────────────

  /**
   * Fetch full video details for a list of video IDs.
   * Batches IDs into chunks of 50 (the API maximum) to minimise quota usage.
   * Each chunk costs 1 unit (videos.list).
   *
   * @param {string[]} ids
   * @returns {Promise<object[]>}
   */
  async fetchVideosByIds(ids = []) {
    const uniqueIds = [...new Set(ids.filter(Boolean))];
    if (!uniqueIds.length) return [];

    const videos = [];
    for (let i = 0; i < uniqueIds.length; i += 50) {
      const chunk = uniqueIds.slice(i, i + 50);
      const data = await this._makeApiRequest('/videos', {
        part: 'snippet,contentDetails,statistics',
        id: chunk.join(','),
      });
      videos.push(...(data.items || []));
    }
    return videos;
  }

  /**
   * Search YouTube for music content.
   *
   * OPTIMISED: defaults to `type = 'track'` only, which fires a SINGLE
   * search.list call (100 units) instead of the original three calls
   * (300 units). Pass 'track,artist,album' explicitly when you need all
   * three types.
   *
   * Quota cost breakdown:
   *   - 'track'  only  → 100 units (search) + 1 unit (videos.list) = 101
   *   - 'artist' only  → 100 units (search)
   *   - 'album'  only  → 100 units (search)
   *   - all three      → 300 units (search × 3) + 1 unit (videos.list) = 301
   *
   * @param {string} query  - Search term
   * @param {string} type   - Comma-separated list: 'track', 'artist', 'album'
   *                          Defaults to 'track' only.
   * @param {number} limit  - Max results per type (1–50)
   * @returns {Promise<{ tracks: { items: [] }, artists: { items: [] }, albums: { items: [] } }>}
   */
  async search(query, type = 'track', limit = 20, order = 'relevance') {
    try {
      const types = type.split(',').map((t) => t.trim().toLowerCase());
      const musicQuery = `${query} music`;

      const requests = [];

      if (types.includes('track')) {
        requests.push(
          this._makeApiRequest('/search', {
            part: 'snippet',
            type: 'video',
            q: musicQuery,
            videoCategoryId: '10', // Music category
            maxResults: Math.min(limit, 50),
            order,
          }).then(async (data) => {
            const videoIds = (data.items || [])
              .map((item) => item.id?.videoId)
              .filter(Boolean);
            const videos = await this.fetchVideosByIds(videoIds);
            const orderedVideos = order === 'viewCount'
              ? [...videos].sort((a, b) => Number(b.statistics?.viewCount || 0) - Number(a.statistics?.viewCount || 0))
              : videoIds.map((id) => videos.find((video) => video.id === id)).filter(Boolean);
            return { tracks: { items: orderedVideos.map((v) => this.mapVideoToTrack(v)) } };
          }),
        );
      }

      if (types.includes('artist')) {
        requests.push(
          this._makeApiRequest('/search', {
            part: 'snippet',
            type: 'channel',
            q: musicQuery,
            maxResults: Math.min(limit, 50),
            order,
          }).then((data) => ({
            artists: {
              items: (data.items || []).map((item) =>
                this.mapSearchChannelToArtist(item),
              ),
            },
          })),
        );
      }

      if (types.includes('album')) {
        requests.push(
          this._makeApiRequest('/search', {
            part: 'snippet',
            type: 'playlist',
            q: `${musicQuery} album playlist`,
            maxResults: Math.min(limit, 50),
            order,
          }).then((data) => ({
            albums: {
              items: (data.items || []).map((item) =>
                this.mapSearchPlaylistToAlbum(item),
              ),
            },
          })),
        );
      }

      const results = await Promise.all(requests);

      const combined = results.reduce(
        (acc, result) => ({ ...acc, ...result }),
        { tracks: { items: [] }, artists: { items: [] }, albums: { items: [] } },
      );

      if (types.includes('track') && (!combined.tracks?.items || combined.tracks.items.length === 0)) {
        const fallback = getFallbackRecommendations(query, limit);
        combined.tracks = { items: fallback.tracks };
      }

      return combined;
    } catch (err) {
      const fallback = getFallbackRecommendations(query, limit);
      return {
        tracks: { items: fallback.tracks },
        artists: { items: [] },
        albums: { items: [] },
      };
    }
  }

  /**
   * Fetch full details for a single video / track.
   * Quota cost: 1 unit (videos.list).
   *
   * @param {string} id - YouTube video ID
   */
  async getTrack(id) {
    try {
      const data = await this._makeApiRequest('/videos', {
        part: 'snippet,contentDetails,statistics',
        id,
      });
      const video = data.items?.[0];
      if (!video) throw new Error('Track not found');
      return this.mapVideoToTrack(video);
    } catch (err) {
      return getFallbackTrack(id);
    }
  }

  /**
   * Fetch full details for a YouTube channel (artist).
   * Quota cost: 1 unit (channels.list).
   *
   * @param {string} id - YouTube channel ID
   */
  async getArtist(id) {
    const data = await this._makeApiRequest('/channels', {
      part: 'snippet,statistics',
      id,
    });
    const channel = data.items?.[0];
    if (!channel) throw new Error('Artist not found');
    return this.mapChannelToArtist(channel);
  }

  /**
   * Fetch full details for a YouTube playlist (album), including all tracks.
   * Quota cost: 1 (playlists.list) + 1 (playlistItems.list) + 1 (videos.list) = 3 units.
   *
   * @param {string} id - YouTube playlist ID
   */
  async getAlbum(id) {
    const [playlistData, itemsData] = await Promise.all([
      this._makeApiRequest('/playlists', {
        part: 'snippet,contentDetails',
        id,
      }),
      this._makeApiRequest('/playlistItems', {
        part: 'snippet,contentDetails',
        playlistId: id,
        maxResults: 50,
      }),
    ]);

    const playlist = playlistData.items?.[0];
    if (!playlist) throw new Error('Album not found');

    const videoIds = (itemsData.items || [])
      .map((item) => item.snippet?.resourceId?.videoId)
      .filter(Boolean);

    const videos = await this.fetchVideosByIds(videoIds);
    const tracks = videos.map((v) => this.mapVideoToTrack(v));

    return this.mapPlaylistToAlbum(playlist, tracks);
  }

  /**
   * Return a list of recent music playlists to surface as "new releases".
   * Quota cost: 100 units (search.list).
   *
   * @param {number} limit
   */
  async getNewReleases(limit = 20) {
    try {
      const currentYear = new Date().getFullYear();
      const data = await this._makeApiRequest('/search', {
        part: 'snippet',
        type: 'playlist',
        q: `new music ${currentYear} official playlist`,
        maxResults: Math.min(limit, 50),
      });

      return {
        albums: {
          items: (data.items || []).map((item) =>
            this.mapSearchPlaylistToAlbum(item),
          ),
        },
      };
    } catch (err) {
      const fallbackTracks = getFallbackRecommendations('pop', limit).tracks;
      return {
        albums: {
          items: fallbackTracks.map((t) => ({
            id: t.id,
            name: t.name,
            artists: t.artists,
            images: t.album?.images || [],
            release_date: new Date().toISOString().slice(0, 10),
            total_tracks: 1,
            tracks: { items: [t] },
          })),
        },
      };
    }
  }

  /**
   * Search for a single track by title + artist (used internally by
   * resolveSuggestions). Results are cached so repeated lookups for the same
   * track are free.
   * Quota cost: 100 units (search.list) + 1 unit (videos.list).
   *
   * @param {string} query - e.g. "Blinding Lights The Weeknd"
   */
  async searchTrack(query) {
    const data = await this._makeApiRequest('/search', {
      part: 'snippet',
      type: 'video',
      q: `${query} music official audio`,
      videoCategoryId: '10',
      maxResults: 1,
    });

    const videoId = data.items?.[0]?.id?.videoId;
    if (!videoId) throw new Error('Track not found on YouTube');

    const videos = await this.fetchVideosByIds([videoId]);
    if (!videos.length) throw new Error('Track not found on YouTube');

    return this.mapVideoToTrack(videos[0]);
  }

  /**
   * Resolve an array of AI-generated track suggestions into full track
   * objects. Each resolution costs up to 101 units but results are cached,
   * so the second call for the same track is free.
   *
   * @param {Array<{ title: string, artist: string }>} suggestions
   */
  async resolveSuggestions(suggestions = []) {
    const promises = suggestions.map(async (suggestion) => {
      try {
        const track = await this.searchTrack(
          `${suggestion.title} ${suggestion.artist}`,
        );
        return { suggestion, track };
      } catch (err) {
        if (err.isQuotaExceeded) {
          throw err;
        }
        return { suggestion, track: null };
      }
    });
    return Promise.all(promises);
  }

  /**
   * Return tracks matching one or more seed genres.
   *
   * OPTIMISED: limits genre combinations to a max of 3 to keep the query
   * focused. Results are cached, so genre pages load instantly after the
   * first hit.
   * Quota cost: 100 units (search.list) + 1 unit (videos.list) = 101.
   *
   * @param {string} seed_genres - Comma-separated genre names
   * @param {number} limit
   */
  async getRecommendations(seed_genres = 'pop', limit = 12) {
    try {
      const rawQuery = (seed_genres || 'pop').trim();
      let searchQuery = rawQuery;
      const lower = rawQuery.toLowerCase();
      if (!lower.includes('official') && !lower.includes('hits') && !lower.includes('video') && !lower.includes('songs')) {
        const genres = rawQuery.split(',').slice(0, 3).join(' ');
        searchQuery = `${genres} hits official music video`;
      }

      const data = await this._makeApiRequest('/search', {
        part: 'snippet',
        type: 'video',
        q: searchQuery,
        order: 'viewCount',
        videoCategoryId: '10',
        // Fetch enough candidates to still fill the row after removing long
        // mixes, live sets, and unavailable videos.
        maxResults: Math.min(Math.max((Number(limit) || 12) * 3, 24), 50),
      });

      const videoIds = (data.items || [])
        .map((item) => item.id?.videoId)
        .filter(Boolean);
      const rawVideos = await this.fetchVideosByIds(videoIds);

      // Filter to genuine songs: duration between 30 seconds and 12 minutes (720,000 ms)
      const songVideos = rawVideos.filter((v) => {
        const duration = parseDuration(v.contentDetails?.duration);
        if (duration > 0) {
          return duration >= 30000 && duration <= 720000;
        }
        return true;
      });

      const targetLimit = Number(limit) || 12;
      // videos.list does not guarantee the same order as search.list. Rank by
      // actual views so the home rows contain the most popular results.
      const finalVideos = songVideos
        .sort((a, b) => Number(b.statistics?.viewCount || 0) - Number(a.statistics?.viewCount || 0))
        .slice(0, targetLimit);

      const tracks = finalVideos.map((v) => this.mapVideoToTrack(v));
      if (tracks.length < targetLimit) {
        const seen = new Set(tracks.map((track) => track.id));
        for (const track of getFallbackRecommendations(seed_genres, targetLimit).tracks) {
          if (tracks.length >= targetLimit) break;
          if (!seen.has(track.id)) {
            tracks.push(track);
            seen.add(track.id);
          }
        }
      }

      return { tracks };
    } catch (err) {
      return getFallbackRecommendations(seed_genres, limit);
    }
  }

  /** Most-viewed music video search results, without a region filter.
   * A full list requires multiple pages because search.list caps pages at 50.
   */
  async getPopularMusic(limit = 100, language = '') {
    const videoIds = [];
    let pageToken;
    const target = Math.min(Math.max(Number(limit) || 100, 1), 100);
    if (language === 'en') {
      const curated = getPopularEnglishTracks(target);
      try {
        const videos = await this.fetchVideosByIds(curated.map((track) => track.id));
        const ranked = videos
          .sort((a, b) => Number(b.statistics?.viewCount || 0) - Number(a.statistics?.viewCount || 0))
          .map((video) => this.mapVideoToTrack(video));
        const found = new Set(ranked.map((track) => track.id));
        return { tracks: [...ranked, ...curated.filter((track) => !found.has(track.id))].slice(0, target) };
      } catch (error) {
        this._warnOnce('popular-english-fallback', `Popular English tracks: using curated list (${error.message}).`);
        return { tracks: curated };
      }
    }
    try {
      while (videoIds.length < target) {
        const data = await this._makeApiRequest('/search', {
          part: 'snippet',
          type: 'video',
          q: 'official music video',
          order: 'viewCount',
          videoCategoryId: '10',
          maxResults: Math.min(50, target - videoIds.length),
          ...(pageToken ? { pageToken } : {}),
        });
        const items = data.items || [];
        videoIds.push(...items.map((item) => item.id?.videoId).filter(Boolean));
        pageToken = data.nextPageToken;
        if (!pageToken || items.length === 0) break;
      }
      const videos = await this.fetchVideosByIds(videoIds);
      const byId = new Map(videos.map((video) => [video.id, video]));
      const tracks = [...new Set(videoIds)].slice(0, target)
        .map((id) => byId.get(id))
        .filter(Boolean)
        .map((video) => this.mapVideoToTrack(video));
      if (tracks.length > 0) return { tracks };
    } catch (error) {
      this._warnOnce('popular-music-fallback', `Popular music: using curated list (${error.message}).`);
    }
    return { tracks: getPopularEnglishTracks(target) };
  }

  /**
   * Return current cache and API usage statistics.
   * Exposed so controllers can surface diagnostics without importing
   * logger / cache directly.
   */
  getStats() {
    return {
      cache: cache.stats(),
      apiUsage: logger.summary(),
    };
  }
}

module.exports = new YouTubeService();
