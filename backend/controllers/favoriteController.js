const Favorite = require('../models/Favorite');

// @desc    Add a favorite song
// @route   POST /api/favorites
// @access  Private
const addFavorite = async (req, res, next) => {
  try {
    const { youtubeVideoId, title, artist, album, coverArt, durationMs } = req.body;

    if (!youtubeVideoId || !title || !artist) {
      return res.status(400).json({ message: 'Please provide required track details' });
    }

    const existingFavorite = await Favorite.findOne({
      user: req.user.id,
      youtubeVideoId,
    });

    if (existingFavorite) {
      return res.status(400).json({ message: 'Track already in favorites' });
    }

    const favorite = await Favorite.create({
      user: req.user.id,
      youtubeVideoId,
      title,
      artist,
      album,
      coverArt,
      durationMs,
    });

    res.status(201).json(favorite);
  } catch (err) {
    next(err);
  }
};

// @desc    Get all favorite songs
// @route   GET /api/favorites
// @access  Private
const getFavorites = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(favorites);
  } catch (err) {
    next(err);
  }
};

// @desc    Remove a favorite song
// @route   DELETE /api/favorites/:id
// @access  Private
const removeFavorite = async (req, res, next) => {
  try {
    const favorite = await Favorite.findById(req.params.id);

    if (!favorite) {
      return res.status(404).json({ message: 'Favorite not found' });
    }

    if (favorite.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to remove this favorite' });
    }

    await favorite.deleteOne();

    res.json({ message: 'Favorite removed successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  addFavorite,
  getFavorites,
  removeFavorite,
};
