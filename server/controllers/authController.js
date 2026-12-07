const crypto = require('crypto');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPortalCookieName } = require('../middleware/authMiddleware');
const { isValidEmail, isValidPhone } = require('../middleware/securityMiddleware');

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return process.env.JWT_SECRET;
};

const generateToken = (id, role, tokenVersion = 0) =>
  jwt.sign({ id, role, tv: tokenVersion }, getJwtSecret(), { expiresIn: '1d' });

const setAuthCookie = (req, res, token) => {
  const cookieName = getPortalCookieName(req);
  res.cookie(cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/'
  });
};

const hashOtp = (otp) =>
  crypto.createHmac('sha256', getJwtSecret()).update(String(otp)).digest('hex');

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, hostelDetails } = req.body;

    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
      return res.status(400).json({ message: 'Full name must be between 2 and 80 characters.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: 'Password must be between 8 and 128 characters.' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: 'Please enter a valid phone number.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: cleanEmail })) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    const cleanHostel = {
      hostelName: typeof hostelDetails?.hostelName === 'string' ? hostelDetails.hostelName.trim().slice(0, 80) : '',
      roomNumber: typeof hostelDetails?.roomNumber === 'string' ? hostelDetails.roomNumber.trim().slice(0, 30) : ''
    };

    const salt = await bcrypt.genSalt(12);
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: await bcrypt.hash(password, salt),
      phone: phone.trim(),
      role: 'customer',
      tokenVersion: 0,
      hostelDetails: cleanHostel
    });

    const token = generateToken(user._id, user.role, user.tokenVersion);
    setAuthCookie(req, res, token);

    return res.status(201).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      hostelDetails: user.hostelDetails
    });
  } catch (error) {
    return next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account has been suspended. Please contact admin.' });
    }

    // If signing in via Admin Portal, reject non-admin users before issuing an admin cookie
    if (req.headers['x-portal'] === 'admin' && user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. This portal is strictly for administrators.' });
    }

    const token = generateToken(user._id, user.role, user.tokenVersion ?? 0);
    setAuthCookie(req, res, token);

    return res.json({
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      hostelDetails: user.hostelDetails
    });
  } catch (error) {
    return next(error);
  }
};

const logoutUser = (req, res) => {
  const cookieName = getPortalCookieName(req);
  res.clearCookie(cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/'
  });
  return res.status(200).json({ message: 'Logged out successfully.' });
};

const getMe = async (req, res) => res.status(200).json(req.user);

/**
 * Step 1 of Password Reset: Request a 6-digit OTP (non-enumerating, blocks admin self-reset).
 */
const requestPasswordReset = async (req, res, next) => {
  try {
    const { email, phone } = req.body;
    if (!isValidEmail(email) || !isValidPhone(phone)) {
      return res.status(400).json({ message: 'Valid email address and registered phone number are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim().replace(/[\s\-+()]/g, '');

    const user = await User.findOne({ email: cleanEmail });
    if (user && user.isActive && user.role !== 'admin') {
      const userPhone = (user.phone || '').trim().replace(/[\s\-+()]/g, '');
      if (userPhone && userPhone === cleanPhone) {
        const otp = String(crypto.randomInt(100000, 1000000));
        user.resetOtpHash = hashOtp(otp);
        user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
        user.resetOtpAttempts = 0;
        await user.save();

        if (process.env.NODE_ENV !== 'production') {
          console.info(`[DEV OTP] Password reset code for ${cleanEmail}: ${otp} (expires in 10m)`);
        }
      }
    }

    // Always return identical generic message to prevent account/phone enumeration
    return res.status(200).json({
      message: 'If your email and phone match an active student account, a 6-digit verification code has been issued.'
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Step 2 of Password Reset: Verify OTP & set new password, invalidating all active sessions.
 */
const confirmPasswordReset = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!isValidEmail(email) || typeof otp !== 'string' || !/^\d{6}$/.test(otp.trim())) {
      return res.status(400).json({ message: 'Valid email and 6-digit verification code are required.' });
    }
    if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({ message: 'New password must be between 8 and 128 characters.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select('+resetOtpHash +resetOtpExpires +resetOtpAttempts');

    if (
      !user ||
      !user.isActive ||
      user.role === 'admin' ||
      !user.resetOtpHash ||
      !user.resetOtpExpires ||
      user.resetOtpExpires < new Date()
    ) {
      return res.status(400).json({ message: 'Invalid or expired verification code.' });
    }

    if ((user.resetOtpAttempts || 0) >= 5) {
      return res.status(429).json({ message: 'Too many invalid verification attempts. Please request a new code.' });
    }

    const submittedHash = Buffer.from(hashOtp(otp.trim()), 'hex');
    const storedHash = Buffer.from(user.resetOtpHash, 'hex');
    const isMatch = submittedHash.length === storedHash.length && crypto.timingSafeEqual(submittedHash, storedHash);

    if (!isMatch) {
      user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({ message: 'Invalid or expired verification code.' });
    }

    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetOtpHash = undefined;
    user.resetOtpExpires = undefined;
    user.resetOtpAttempts = 0;
    user.tokenVersion = (user.tokenVersion || 0) + 1; // Revoke all old JWT sessions
    await user.save();

    return res.status(200).json({ message: 'Password reset successfully. You can now log in.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getMe,
  requestPasswordReset,
  confirmPasswordReset
};
