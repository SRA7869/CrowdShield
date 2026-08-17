const mongoose = require('mongoose');

const densityHistorySchema = new mongoose.Schema({
  people: { type: Number, required: true },
  avgDensity: { type: Number, required: true },
  time: { type: Date, default: Date.now },
});

module.exports = mongoose.model('DensityHistory', densityHistorySchema);
