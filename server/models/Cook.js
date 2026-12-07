const mongoose = require('mongoose');

const cookSchema = new mongoose.Schema({
  name: { type: String, required: true },
  specialty: { type: String, required: true },
  bio: { type: String, required: true },
  hygieneRating: { type: Number, default: 5 },
  imageUrl: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Cook', cookSchema);
