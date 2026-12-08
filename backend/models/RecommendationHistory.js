const mongoose = require('mongoose');

const recommendationHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    prompt: {
      type: String,
      required: true,
    },
    recommendedTracks: [
      {
        youtubeVideoId: String,
        title: String,
        artist: String,
        album: String,
      }
    ],
    mood: {
      type: String,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('RecommendationHistory', recommendationHistorySchema);
