const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Discount code is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  title: {
    type: String,
    required: [true, 'Offer title is required'],
    trim: true
  },
  description: {
    type: String,
    default: '',
    trim: true
  },
  discountType: {
    type: String,
    enum: ['flat', 'percentage'],
    default: 'flat'
  },
  discountValue: {
    type: Number,
    required: [true, 'Discount value is required'],
    min: [1, 'Discount value must be at least 1']
  },
  minOrderAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  maxDiscount: {
    type: Number,
    default: null
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  timesUsed: {
    type: Number,
    default: 0
  },
  maxUses: {
    type: Number,
    default: null,
    min: 1
  },
  usedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Targeting options:
  // 'all' = public to everyone
  // 'hostel' = only students from specific hostel (e.g. Hostel 30)
  // 'user' = only specific individual users (by email/ID)
  targetType: {
    type: String,
    enum: ['all', 'hostel', 'user'],
    default: 'all'
  },
  targetHostel: {
    type: String,
    trim: true,
    default: ''
  },
  targetUserEmails: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  targetUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, { timestamps: true });

module.exports = mongoose.model('Offer', offerSchema);
