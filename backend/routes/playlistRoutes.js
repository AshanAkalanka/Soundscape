const express = require('express');
const router = express.Router();
const {
  createPlaylist,
  getPlaylists,
  getPlaylist,
  updatePlaylist,
  deletePlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist,
} = require('../controllers/playlistController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').post(protect, createPlaylist).get(protect, getPlaylists);
router.route('/:id').get(protect, getPlaylist).put(protect, updatePlaylist).delete(protect, deletePlaylist);
router.post('/:id/add-song', protect, addSongToPlaylist);
router.delete('/:id/remove-song/:songId', protect, removeSongFromPlaylist);

module.exports = router;