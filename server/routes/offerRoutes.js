const express = require('express');
const router = express.Router();
const {
  getActiveOffers,
  validateOffer,
  getAllOffers,
  createOffer,
  updateOffer,
  deleteOffer
} = require('../controllers/offerController');
const { protect, authorize, optionalAuth } = require('../middleware/authMiddleware');
const { createRateLimiter, validateObjectIdParam } = require('../middleware/securityMiddleware');

const validateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 45,
  message: 'Too many promo validation attempts. Please try again shortly.'
});

// Public/Customer routes with optional authentication for personalized targeting
router.get('/', optionalAuth, getActiveOffers);
router.post('/validate', validateLimiter, optionalAuth, validateOffer);

// Admin-only management routes
router.get('/all', protect, authorize('admin'), getAllOffers);
router.post('/', protect, authorize('admin'), createOffer);
router.route('/:id')
  .all(validateObjectIdParam('id'))
  .put(protect, authorize('admin'), updateOffer)
  .delete(protect, authorize('admin'), deleteOffer);

module.exports = router;
