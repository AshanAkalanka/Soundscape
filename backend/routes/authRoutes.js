const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
  getHistory,
  addHistory,
  clearHistory,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const apiLimiter = require('../middleware/rateLimiter');

router.post('/register', apiLimiter, registerUser);
router.post('/login', apiLimiter, loginUser);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.delete('/delete-account', protect, deleteAccount);
router.get('/history', protect, getHistory);
router.post('/history', protect, addHistory);
router.delete('/history', protect, clearHistory);

module.exports = router;