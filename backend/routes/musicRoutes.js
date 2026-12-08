const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/musicController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');

router.get('/search', optionalProtect, searchMusic);
router.get('/suggest', optionalProtect, getSuggestions);
router.get('/catalog', optionalProtect, getCatalog);
router.get('/track/:id', optionalProtect, getTrackDetails);
router.get('/artist/:id', optionalProtect, getArtistDetails);
router.get('/album/:id', optionalProtect, getAlbumDetails);
router.get('/new-releases', optionalProtect, getNewReleases);
router.get('/recommendations', optionalProtect, getRecommendations);
router.get('/popular', optionalProtect, getPopularMusic);
router.get('/stats', protect, getStats); // YouTube API usage & cache stats

module.exports = router;
