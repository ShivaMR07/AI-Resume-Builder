const express = require('express');
const {
  register,
  login,
  getMe,
  updateProfile,
  logout,
  getGoogleConfig,
  googleAuth,
  getGoogleUrl,
  googleCallback,
} = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.use(authLimiter);

router.post('/register', register);
router.post('/login', login);
router.get('/google/config', getGoogleConfig);
router.post('/google', googleAuth);
router.get('/google/url', getGoogleUrl);
router.get('/google/callback', googleCallback);

router.get('/me', requireAuth, getMe);
router.patch('/profile', requireAuth, updateProfile);
router.post('/logout', requireAuth, logout);

module.exports = router;
