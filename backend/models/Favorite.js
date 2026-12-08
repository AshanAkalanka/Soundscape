const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    youtubeVideoId: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    artist: {
      type: String,
      required: true,
    },
    album: {
      type: String,
    },
    coverArt: {
      type: String,
    },
    durationMs: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

favoriteSchema.index({ user: 1, youtubeVideoId: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);
