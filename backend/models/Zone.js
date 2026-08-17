const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema({
  zone_id: { type: String, required: true, unique: true },
  area_sqm: { type: Number, default: 80 }, // used for real density calc: people_count / area_sqm
  density: { type: Number, default: 0 },
  people_count: { type: Number, default: 0 },
  risk_level: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  x: { type: Number, required: true },
  y: { type: Number, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Zone', zoneSchema);
