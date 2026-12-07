const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ meal: { type: mongoose.Schema.Types.ObjectId, ref: 'Meal', required: true }, quantity: { type: Number, required: true, default: 1 } }],
  totalAmount: { type: Number, required: true },
  subtotal: { type: Number, default: 0 },
  discountCode: { type: String, default: null },
  discountAmount: { type: Number, default: 0 },
  deliveryAddress: { hostelName: { type: String, required: true }, roomNumber: { type: String, required: true } },
  status: { type: String, enum: ['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'], default: 'Pending' },
  paymentMethod: { type: String, default: 'COD' },
  isFeedbackGiven: { type: Boolean, default: false }
}, { timestamps: true });
module.exports = mongoose.model('Order', orderSchema);
