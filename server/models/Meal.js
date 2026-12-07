const mongoose = require('mongoose');
const mealSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  imageUrl: { type: String, required: true },
  price: { type: Number, default: 300 },
  cook: { type: mongoose.Schema.Types.ObjectId, ref: 'Cook', required: true },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('Meal', mealSchema);
