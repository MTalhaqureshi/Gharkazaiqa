const express = require('express');
const router = express.Router();
const { addFeedback, getFeedbackStats } = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/authMiddleware');
router.route('/').post(protect, addFeedback);
router.route('/stats').get(protect, authorize('admin'), getFeedbackStats);
module.exports = router;
