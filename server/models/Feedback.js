const mongoose = require('mongoose');
const feedbackSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tasteRating: { type: Number, required: true, min: 1, max: 5 },
  hygieneRating: { type: Number, required: true, min: 1, max: 5 },
  deliveryRating: { type: Number, required: true, min: 1, max: 5 },
  wouldOrderAgain: { type: Boolean, required: true },
  comments: { type: String }
}, { timestamps: true });
module.exports = mongoose.model('Feedback', feedbackSchema);
