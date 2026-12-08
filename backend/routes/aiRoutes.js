const express = require('express');
const router = express.Router();
const {
  chat,
  detectMood,
  recommend,
  generatePlaylist,
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/chat', protect, chat);
router.post('/mood', protect, detectMood);
router.post('/recommend', protect, recommend);
router.post('/generate-playlist', protect, generatePlaylist);

module.exports = router;