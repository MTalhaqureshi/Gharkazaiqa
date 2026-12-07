const express = require('express');
const router = express.Router();
const {
  addOrderItems,
  getMyOrders,
  getOrders,
  updateOrderStatus,
  cancelOrder,
  deleteOrder,
  getOrderStats
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { createRateLimiter, validateObjectIdParam } = require('../middleware/securityMiddleware');

const orderCreateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many order submissions. Please wait a few minutes.'
});

router.route('/')
  .post(protect, orderCreateLimiter, addOrderItems)
  .get(protect, authorize('admin'), getOrders);

router.route('/stats').get(protect, authorize('admin'), getOrderStats);
router.route('/myorders').get(protect, getMyOrders);
router.route('/:id/status').put(validateObjectIdParam('id'), protect, authorize('admin'), updateOrderStatus);
router.route('/:id/cancel').put(validateObjectIdParam('id'), protect, cancelOrder);
router.route('/:id').delete(validateObjectIdParam('id'), protect, deleteOrder);

module.exports = router;
