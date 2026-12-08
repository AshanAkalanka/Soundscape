const { runAgent } = require('../services/musicAgentService');
const youtubeService = require('../services/youtubeService');
const ChatHistory = require('../models/ChatHistory');
const RecommendationHistory = require('../models/RecommendationHistory');
const User = require('../models/User');
const Favorite = require('../models/Favorite');

const mapTrack = (track, reason = '') => ({
  id: track.id,
  youtubeVideoId: track.youtube_video_id || track.id,
  title: track.name,
  artist: track.artists?.[0]?.name || 'Unknown artist',
  album: track.album?.name || 'YouTube',
  coverArt: track.album?.images?.[0]?.url || '',
  durationMs: track.duration_ms || 0,
  reason,
});

const favoriteAsTrack = (favorite) => ({
  id: favorite.youtubeVideoId,
  youtube_video_id: favorite.youtubeVideoId,
  name: favorite.title,
  artists: [{ name: favorite.artist }],
  album: { name: favorite.album || 'YouTube', images: [{ url: favorite.coverArt || '' }] },
  duration_ms: favorite.durationMs || 0,
});

const loadProfile = async (userId) => {
  const [user, favorites] = await Promise.all([
    User.findById(userId),
    Favorite.find({ user: userId }).sort({ createdAt: -1 }).limit(20),
  ]);
  return {
    profile: {
      name: user?.name || '',
      favoriteGenres: user?.favoriteGenres || [],
      favoriteArtists: [...new Set(favorites.map((item) => item.artist).filter(Boolean))],
    },
    favorites,
  };
};

const findCandidates = async (searchQuery, favorites) => {
  const favoritesAsTracks = favorites.map(favoriteAsTrack);
  let searchTracks = [];
  try {
    const result = await youtubeService.search(searchQuery, 'track', 20);
    searchTracks = result.tracks?.items || [];
  } catch (error) {
    if (!favoritesAsTracks.length) throw error;
    console.warn('[Music agent] YouTube search unavailable; using favorite tracks');
  }
  const unique = new Map();
  for (const track of [...searchTracks, ...favoritesAsTracks]) {
    const id = track.youtube_video_id || track.id;
    if (id && !unique.has(id)) unique.set(id, track);
  }
  return [...unique.values()].slice(0, 30);
};

const askAgent = async ({ message, mode, profile, favorites, history = [] }) => {
  const context = { message, mode, profile, history };
  const plan = await runAgent('plan', context);
  if (plan.intent !== 'recommend') {
    return { response: plan.response, tracks: [], mood: plan.mood || '' };
  }

  const tracks = await findCandidates(plan.search_query, favorites);
  if (!tracks.length) {
    return {
      response: 'I could not find playable tracks for that request. Try another artist or mood.',
      tracks: [],
      mood: plan.mood || '',
    };
  }
  const candidates = tracks.map((track) => ({
    id: track.youtube_video_id || track.id,
    title: track.name,
    artist: track.artists?.[0]?.name || 'Unknown artist',
  }));
  const selection = await runAgent('select', { ...context, plan, candidates });
  const byId = new Map(tracks.map((track) => [track.youtube_video_id || track.id, track]));
  const playableTracks = (selection.selections || [])
    .filter((item) => byId.has(item.id))
    .map((item) => mapTrack(byId.get(item.id), item.reason));
  return { response: selection.response, tracks: playableTracks, mood: plan.mood || '' };
};

const handleError = (error, res, next) => {
  if (error.status === 429 || error.isQuotaExceeded) res.status(429);
  next(error);
};

// POST /api/ai/chat — the mobile and web clients keep their existing response shape.
const chat = async (req, res, next) => {
  try {
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    if (!message || message.length > 1000) {
      return res.status(400).json({ message: 'Provide a message of up to 1000 characters' });
    }
    const { profile, favorites } = await loadProfile(req.user.id);
    let chatHistory = await ChatHistory.findOne({ user: req.user.id });
    if (!chatHistory) chatHistory = new ChatHistory({ user: req.user.id, messages: [] });
    const history = chatHistory.messages.slice(-8).map((item) => ({
      role: item.role,
      content: item.content,
    }));
    const result = await askAgent({ message, mode: 'chat', profile, favorites, history });
    chatHistory.messages.push({ role: 'user', content: message });
    chatHistory.messages.push({ role: 'ai', content: result.response });
    await chatHistory.save();
    res.json({ response: result.response, tracks: result.tracks });
  } catch (error) {
    handleError(error, res, next);
  }
};

// POST /api/ai/mood
const detectMood = async (req, res, next) => {
  try {
    const message = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!message || message.length > 1000) {
      return res.status(400).json({ message: 'Provide text of up to 1000 characters' });
    }
    const { profile } = await loadProfile(req.user.id);
    const plan = await runAgent('plan', { message, mode: 'mood', profile, history: [] });
    res.json({ mood: plan.mood || 'neutral' });
  } catch (error) {
    next(error);
  }
};

// POST /api/ai/recommend
const recommend = async (req, res, next) => {
  try {
    const message = typeof req.body.prompt === 'string' ? req.body.prompt.trim() : '';
    if (!message || message.length > 1000) {
      return res.status(400).json({ message: 'Provide a prompt of up to 1000 characters' });
    }
    const { profile, favorites } = await loadProfile(req.user.id);
    const result = await askAgent({ message, mode: 'recommend', profile, favorites });
    await RecommendationHistory.create({
      user: req.user.id,
      prompt: message,
      mood: result.mood,
      recommendedTracks: result.tracks.map((track) => ({
        youtubeVideoId: track.youtubeVideoId,
        title: track.title,
        artist: track.artist,
        album: track.album,
      })),
    });
    res.json(result.tracks);
  } catch (error) {
    handleError(error, res, next);
  }
};

// POST /api/ai/generate-playlist
const generatePlaylist = async (req, res, next) => {
  try {
    const mood = typeof req.body.mood === 'string' ? req.body.mood.trim() : '';
    if (!mood || mood.length > 100) {
      return res.status(400).json({ message: 'Provide a mood of up to 100 characters' });
    }
    const { profile, favorites } = await loadProfile(req.user.id);
    const result = await askAgent({
      message: `Make me a ${mood} music playlist`,
      mode: 'playlist',
      profile,
      favorites,
    });
    res.json({ playlistName: `${mood} Mix`, tracks: result.tracks });
  } catch (error) {
    handleError(error, res, next);
  }
};

module.exports = { chat, detectMood, recommend, generatePlaylist };
