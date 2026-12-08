const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ListeningHistory = require('../models/ListeningHistory');
const { registerValidation, loginValidation } = require('../validators/authValidator');

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { error } = registerValidation(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { name, password } = req.body;
    const email = req.body.email.trim().toLowerCase();

    const userExists = await User.findOne({
      email: new RegExp(`^${escapeRegex(email)}$`, 'i'),
    });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        favoriteGenres: user.favoriteGenres || [],
        profileImage: user.profileImage || '',
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (err) {
    next(err);
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { error } = loginValidation(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { email, password } = req.body;
    const cleanEmail = email.trim();

    const user = await User.findOne({
      email: new RegExp(`^${escapeRegex(cleanEmail)}$`, 'i'),
    }).select('+password');

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        favoriteGenres: user.favoriteGenres || [],
        profileImage: user.profileImage || '',
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (err) {
    next(err);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    res.json(req.user);
  } catch (err) {
    next(err);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (user) {
      user.name = req.body.name || user.name;
      user.favoriteGenres = req.body.favoriteGenres || user.favoriteGenres;
      if (req.body.profileImage !== undefined) {
        user.profileImage = req.body.profileImage;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        favoriteGenres: updatedUser.favoriteGenres,
        profileImage: updatedUser.profileImage,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (err) {
    next(err);
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('+password');
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Please provide old and new password' });
    }

    if (!(await user.matchPassword(oldPassword))) {
      return res.status(401).json({ message: 'Old password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete account
// @route   DELETE /api/auth/delete-account
// @access  Private
const deleteAccount = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user listening history
// @route   GET /api/auth/history
// @access  Private
const getHistory = async (req, res, next) => {
  try {
    const items = await ListeningHistory.find({ user: req.user.id })
      .sort({ playedAt: -1 })
      .limit(40);
    res.json(items);
  } catch (err) {
    next(err);
  }
};

// @desc    Record a played track in user listening history
// @route   POST /api/auth/history
// @access  Private
const addHistory = async (req, res, next) => {
  try {
    const { youtubeVideoId, title, artist, album, coverArt, durationMs } = req.body;
    if (!youtubeVideoId || !title || !artist) {
      return res.status(400).json({ message: 'Please provide required track details' });
    }
    await ListeningHistory.deleteMany({ user: req.user.id, youtubeVideoId });
    const entry = await ListeningHistory.create({
      user: req.user.id,
      youtubeVideoId,
      title,
      artist,
      album,
      coverArt,
      durationMs: durationMs || 0,
      playedAt: new Date(),
    });
    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
};

// @desc    Clear user listening history
// @route   DELETE /api/auth/history
// @access  Private
const clearHistory = async (req, res, next) => {
  try {
    await ListeningHistory.deleteMany({ user: req.user.id });
    res.json({ message: 'History cleared' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
  getHistory,
  addHistory,
  clearHistory,
};