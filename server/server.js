const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Refuse to start in any environment without a strong JWT_SECRET
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('❌ FATAL: JWT_SECRET environment variable must be set and at least 32 characters.');
  process.exit(1);
}

const {
  securityHeaders,
  parseCookies,
  sanitizeNoSql,
  createRateLimiter,
  errorHandler
} = require('./middleware/securityMiddleware');

const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const userRoutes = require('./routes/userRoutes');
const offerRoutes = require('./routes/offerRoutes');
const Offer = require('./models/Offer');

const app = express();
app.disable('x-powered-by');

const allowedOrigins = (process.env.CLIENT_ORIGINS || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(securityHeaders);
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser / same-origin requests with no Origin header, or explicitly allowed origins
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS: Origin not allowed'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Portal']
}));
app.use(express.json({ limit: '100kb' }));
app.use(parseCookies);
app.use(sanitizeNoSql);

// General API rate limit
app.use('/api', createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Too many API requests from this IP. Please slow down.'
}));

app.get('/api/health', (req, res) => res.status(200).json({ message: 'API is running!' }));

app.use('/api/auth', authRoutes);
app.use('/api', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin/users', userRoutes);
app.use('/api/offers', offerRoutes);

// 404 fallback
app.use((req, res) => res.status(404).json({ message: 'Endpoint not found.' }));

// Centralized sanitized error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://localhost:27017/ghar-ka-zaiqa';

const databaseConnection = mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');

    // Seed default discount offers if none exist
    try {
      const offerCount = await Offer.countDocuments();
      if (offerCount === 0) {
        await Offer.create([
          {
            code: 'WELCOME50',
            title: 'Welcome Student Special',
            description: 'Flat Rs. 50 off on your home-cooked meal order!',
            discountType: 'flat',
            discountValue: 50,
            minOrderAmount: 300,
            isActive: true
          },
          {
            code: 'HOSTEL10',
            title: 'Hostel Group 10% Discount',
            description: 'Get 10% off when ordering meals for you and your roommates.',
            discountType: 'percentage',
            discountValue: 10,
            minOrderAmount: 500,
            maxDiscount: 150,
            isActive: true
          }
        ]);
        console.log('🎉 Seeded default discount offers (WELCOME50, HOSTEL10)');
      }
    } catch (seedErr) {
      console.warn('Notice: Could not seed default offers:', seedErr.message);
    }

    if (require.main === module) {
      app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
    }
  })
  .catch((err) => console.log('❌ MongoDB connection error:', err));

app.databaseConnection = databaseConnection;

module.exports = app;
