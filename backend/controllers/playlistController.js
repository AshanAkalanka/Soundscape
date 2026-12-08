const Playlist = require('../models/Playlist');

// @desc    Create a playlist
// @route   POST /api/playlists
// @access  Private
const createPlaylist = async (req, res, next) => {
  try {
    const { name, description, isPublic } = req.body;

    const playlist = await Playlist.create({
      user: req.user.id,
      name,
      description,
      isPublic,
    });

    res.status(201).json(playlist);
  } catch (err) {
    next(err);
  }
};

// @desc    Get all playlists for a user
// @route   GET /api/playlists
// @access  Private
const getPlaylists = async (req, res, next) => {
  try {
    const playlists = await Playlist.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(playlists);
  } catch (err) {
    next(err);
  }
};

// @desc    Get playlist details
// @route   GET /api/playlists/:id
// @access  Private
const getPlaylist = async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.user.toString() !== req.user.id && !playlist.isPublic) {
      return res.status(401).json({ message: 'Not authorized to view this playlist' });
    }

    res.json(playlist);
  } catch (err) {
    next(err);
  }
};

// @desc    Update playlist
// @route   PUT /api/playlists/:id
// @access  Private
const updatePlaylist = async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to update this playlist' });
    }

    const { name, description, isPublic } = req.body;

    playlist.name = name || playlist.name;
    playlist.description = description !== undefined ? description : playlist.description;
    playlist.isPublic = isPublic !== undefined ? isPublic : playlist.isPublic;

    const updatedPlaylist = await playlist.save();
    res.json(updatedPlaylist);
  } catch (err) {
    next(err);
  }
};

// @desc    Delete playlist
// @route   DELETE /api/playlists/:id
// @access  Private
const deletePlaylist = async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to delete this playlist' });
    }

    await playlist.deleteOne();
    res.json({ message: 'Playlist removed' });
  } catch (err) {
    next(err);
  }
};

// @desc    Add song to playlist
// @route   POST /api/playlists/:id/add-song
// @access  Private
const addSongToPlaylist = async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to update this playlist' });
    }

    const { youtubeVideoId, title, artist, album, coverArt, durationMs } = req.body;

    if (!youtubeVideoId || !title || !artist) {
      return res.status(400).json({ message: 'Please provide track details' });
    }

    const songExists = playlist.tracks.some((track) => track.youtubeVideoId === youtubeVideoId);
    
    if (songExists) {
      return res.status(400).json({ message: 'Song already exists in playlist' });
    }

    playlist.tracks.push({
      youtubeVideoId,
      title,
      artist,
      album,
      coverArt,
      durationMs,
    });

    const updatedPlaylist = await playlist.save();
    res.json(updatedPlaylist);
  } catch (err) {
    next(err);
  }
};

// @desc    Remove song from playlist
// @route   DELETE /api/playlists/:id/remove-song/:songId
// @access  Private
const removeSongFromPlaylist = async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to update this playlist' });
    }

    playlist.tracks = playlist.tracks.filter(
      (track) => track._id.toString() !== req.params.songId
    );

    const updatedPlaylist = await playlist.save();
    res.json(updatedPlaylist);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPlaylist,
  getPlaylists,
  getPlaylist,
  updatePlaylist,
  deletePlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist,
};