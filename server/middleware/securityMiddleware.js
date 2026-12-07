const mongoose = require('mongoose');

/**
 * Sets defensive HTTP response headers (Helmet-equivalent).
 */
const securityHeaders = (req, res, next) => {
  res.removeHeader('X-Powered-By');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
};

/**
 * Lightweight Cookie header parser -> attaches req.cookies object.
 */
const parseCookies = (req, res, next) => {
  const header = req.headers.cookie;
  const cookies = {};
  if (header && typeof header === 'string') {
    header.split(';').forEach((pair) => {
      const idx = pair.indexOf('=');
      if (idx > 0) {
        const key = pair.slice(0, idx).trim();
        const val = pair.slice(idx + 1).trim();
        try {
          cookies[key] = decodeURIComponent(val);
        } catch {
          cookies[key] = val;
        }
      }
    });
  }
  req.cookies = cookies;
  next();
};

/**
 * Recursively strips MongoDB operator keys ($...) and dotted keys to prevent NoSQL injection.
 */
const stripDangerousKeys = (obj, depth = 0) => {
  if (!obj || typeof obj !== 'object' || depth > 10) return obj;
  if (Array.isArray(obj)) {
    return obj.map((item) => stripDangerousKeys(item, depth + 1));
  }
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.') || key === '__proto__' || key === 'constructor' || key === 'prototype') {
      delete obj[key];
    } else if (obj[key] && typeof obj[key] === 'object') {
      stripDangerousKeys(obj[key], depth + 1);
    }
  }
  return obj;
};

const sanitizeNoSql = (req, res, next) => {
  if (req.body && typeof req.body === 'object') stripDangerousKeys(req.body);
  if (req.query && typeof req.query === 'object') stripDangerousKeys(req.query);
  if (req.params && typeof req.params === 'object') stripDangerousKeys(req.params);
  next();
};

/**
 * Zero-dependency sliding-window rate limiter keyed by client IP.
 */
const createRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 100, message = 'Too many requests, please try again later.' } = {}) => {
  const hits = new Map();

  // Periodic cleanup to avoid unbounded memory growth
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, Math.max(windowMs, 60 * 1000));
  if (cleanup.unref) cleanup.unref();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = hits.get(ip);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 1, resetAt: now + windowMs };
      hits.set(ip, entry);
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      const retrySeconds = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retrySeconds));
      return res.status(429).json({ message });
    }
    next();
  };
};

/**
 * Validates route :id params before hitting MongoDB.
 */
const validateObjectIdParam = (paramName = 'id') => (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params[paramName])) {
    return res.status(400).json({ message: 'Invalid resource identifier.' });
  }
  next();
};

/**
 * Strictly validates HTTP/HTTPS URLs to prevent javascript: or data: URI XSS vectors.
 */
const isValidHttpUrl = (value) => {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const isValidEmail = (value) =>
  typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

const isValidPhone = (value) => {
  if (typeof value !== 'string') return false;
  const digits = value.replace(/[\s\-+()]/g, '');
  return /^\d{7,15}$/.test(digits);
};

/**
 * Centralized Express error handler — avoids leaking raw internal error details to clients.
 */
const errorHandler = (err, req, res, next) => {
  console.error('Unhandled server error:', err);
  if (res.headersSent) return next(err);

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request payload is too large.' });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid identifier format.' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: 'Invalid input data.' });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'A record with these unique details already exists.' });
  }
  if (err.message && err.message.startsWith('CORS:')) {
    return res.status(403).json({ message: 'Origin not allowed.' });
  }

  return res.status(500).json({ message: 'An unexpected internal error occurred.' });
};

module.exports = {
  securityHeaders,
  parseCookies,
  sanitizeNoSql,
  createRateLimiter,
  validateObjectIdParam,
  isValidHttpUrl,
  isValidEmail,
  isValidPhone,
  errorHandler
};
