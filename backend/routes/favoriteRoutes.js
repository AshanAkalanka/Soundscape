const express = require('express');
const router = express.Router();
const {
  addFavorite,
  getFavorites,
  removeFavorite,
} = require('../controllers/favoriteController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').post(protect, addFavorite).get(protect, getFavorites);
router.route('/:id').delete(protect, removeFavorite);

module.exports = router;