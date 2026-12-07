const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
dotenv.config();

const createAdmin = async () => {
  try {
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || '';

    if (!email || !password || password.length < 8) {
      console.error('❌ Provide ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) via environment variables.');
      process.exit(1);
    }

    await mongoose.connect(
      process.env.MONGODB_URI ||
      process.env.MONGO_URI ||
      'mongodb://localhost:27017/ghar-ka-zaiqa'
    );
    const existing = await User.findOne({ email });
    if (existing) {
      console.log('ℹ️  Admin already exists:', existing.email);
      process.exit();
    }

    const salt = await bcrypt.genSalt(12);
    const admin = await User.create({
      name: 'Admin',
      email,
      password: await bcrypt.hash(password, salt),
      phone: process.env.ADMIN_PHONE || '03000000000',
      role: 'admin',
      tokenVersion: 0
    });

    console.log('✅ Admin account created for:', admin.email);
    process.exit();
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

createAdmin();
