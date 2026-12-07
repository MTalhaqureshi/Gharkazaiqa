const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phone: { type: String, required: true, trim: true, maxlength: 25 },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  isActive: { type: Boolean, default: true },
  tokenVersion: { type: Number, default: 0 },
  resetOtpHash: { type: String, select: false },
  resetOtpExpires: { type: Date, select: false },
  resetOtpAttempts: { type: Number, default: 0, select: false },
  hostelDetails: {
    hostelName: { type: String, trim: true, maxlength: 80 },
    roomNumber: { type: String, trim: true, maxlength: 30 }
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
