const express = require('express');
const router = express.Router();
const { getAllUsers, createUser, updateUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateObjectIdParam } = require('../middleware/securityMiddleware');

router.use(protect, authorize('admin')); // all routes below require admin

router.route('/').get(getAllUsers).post(createUser);
router.route('/:id').all(validateObjectIdParam('id')).put(updateUser).delete(deleteUser);

module.exports = router;
