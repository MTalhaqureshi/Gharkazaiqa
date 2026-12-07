const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  logoutUser,
  getMe,
  requestPasswordReset,
  confirmPasswordReset
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { createRateLimiter } = require('../middleware/securityMiddleware');

const authStrictLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many authentication attempts. Please try again in 15 minutes.'
});

const resetLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many password reset requests. Please try again in 15 minutes.'
});

router.post('/register', authStrictLimiter, registerUser);
router.post('/login', authStrictLimiter, loginUser);
router.post('/logout', logoutUser);
router.post('/forgot-password/request', resetLimiter, requestPasswordReset);
router.post('/forgot-password/reset', resetLimiter, confirmPasswordReset);
router.get('/me', protect, getMe);

module.exports = router;
