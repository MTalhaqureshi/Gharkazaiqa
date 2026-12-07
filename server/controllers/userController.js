const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { isValidEmail, isValidPhone } = require('../middleware/securityMiddleware');

// GET /api/admin/users — all users (no passwords or OTP hashes), newest first
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    return res.status(200).json(users);
  } catch (error) {
    return next(error);
  }
};

// POST /api/admin/users — create a new user from admin panel
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, hostelDetails } = req.body;
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
      return res.status(400).json({ message: 'Valid name (2-80 characters) is required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: 'Password must be between 8 and 128 characters.' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: 'Valid phone number is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(400).json({ message: 'A user with this email already exists.' });
    }

    const cleanHostel = hostelDetails
      ? {
          hostelName: typeof hostelDetails.hostelName === 'string' ? hostelDetails.hostelName.trim().slice(0, 80) : '',
          roomNumber: typeof hostelDetails.roomNumber === 'string' ? hostelDetails.roomNumber.trim().slice(0, 30) : ''
        }
      : undefined;

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      phone: phone.trim(),
      role: role === 'admin' ? 'admin' : 'customer',
      hostelDetails: cleanHostel,
      isActive: true,
      tokenVersion: 0
    });

    const safeUser = user.toObject();
    delete safeUser.password;
    return res.status(201).json(safeUser);
  } catch (error) {
    return next(error);
  }
};

// PUT /api/admin/users/:id — update role and/or isActive, revoking old sessions on change
const updateUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot edit your own account from here.' });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    let shouldRevokeTokens = false;

    if (req.body.role !== undefined) {
      const nextRole = req.body.role === 'admin' ? 'admin' : 'customer';
      if (nextRole !== user.role) {
        user.role = nextRole;
        shouldRevokeTokens = true;
      }
    }
    if (req.body.isActive !== undefined) {
      const nextActive = Boolean(req.body.isActive);
      if (!nextActive && user.isActive) shouldRevokeTokens = true;
      user.isActive = nextActive;
    }

    if (shouldRevokeTokens) {
      user.tokenVersion = (user.tokenVersion || 0) + 1;
    }

    const updated = await user.save();
    return res.status(200).json(updated);
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.deleteOne();
    return res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getAllUsers, createUser, updateUser, deleteUser };
