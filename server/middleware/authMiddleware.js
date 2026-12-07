const jwt = require('jsonwebtoken');
const User = require('../models/User');

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return secret;
};

const getPortalCookieName = (req) =>
  req.headers['x-portal'] === 'admin' ? 'gkz_admin_token' : 'gkz_customer_token';

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookieName = getPortalCookieName(req);
  if (req.cookies && req.cookies[cookieName]) {
    return req.cookies[cookieName];
  }
  return null;
};

const verifyTokenAndUser = async (token) => {
  const decoded = jwt.verify(token, getJwtSecret());
  if (!decoded || !decoded.id) return null;

  const user = await User.findById(decoded.id).select('-password');
  if (!user || !user.isActive) return null;

  // Enforce token revocation on password reset, suspension, or role change
  const tokenVersion = decoded.tv ?? 0;
  if (tokenVersion !== (user.tokenVersion ?? 0)) return null;

  return user;
};

const protect = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const user = await verifyTokenAndUser(token);
    if (!user) {
      return res.status(401).json({ message: 'Session invalid or account suspended. Please log in again.' });
    }
    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid or expired token' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authorized' });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied for this role.' });
  }
  return next();
};

const optionalAuth = async (req, res, next) => {
  const token = extractToken(req);
  if (token) {
    try {
      const user = await verifyTokenAndUser(token);
      if (user) req.user = user;
    } catch {
      // Invalid/expired token: continue as unauthenticated guest
    }
  }
  return next();
};

module.exports = { protect, authorize, optionalAuth, getPortalCookieName };
