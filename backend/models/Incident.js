const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  zone_id: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  reportedBy: { type: String, required: true },
  status: { type: String, enum: ['open', 'investigating', 'resolved'], default: 'open' },
  image: { type: String },
  timestamp: { type: Date, default: Date.now },
});

incidentSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
  },
});

module.exports = mongoose.model('Incident', incidentSchema);
