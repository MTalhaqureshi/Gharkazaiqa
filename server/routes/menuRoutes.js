const express = require('express');
const router = express.Router();
const {
  getMeals,
  addMeal,
  updateMeal,
  deleteMeal,
  getCooks,
  addCook,
  updateCook,
  deleteCook
} = require('../controllers/menuController');
const { protect, authorize, optionalAuth } = require('../middleware/authMiddleware');
const { validateObjectIdParam } = require('../middleware/securityMiddleware');

// Meals routes (optionalAuth enables admin-only ?all=true view)
router.route('/meals')
  .get(optionalAuth, getMeals)
  .post(protect, authorize('admin'), addMeal);

router.route('/meals/:id')
  .all(validateObjectIdParam('id'))
  .put(protect, authorize('admin'), updateMeal)
  .delete(protect, authorize('admin'), deleteMeal);

// Cooks/Chefs routes
router.route('/cooks')
  .get(getCooks)
  .post(protect, authorize('admin'), addCook);

router.route('/cooks/:id')
  .all(validateObjectIdParam('id'))
  .put(protect, authorize('admin'), updateCook)
  .delete(protect, authorize('admin'), deleteCook);

module.exports = router;
