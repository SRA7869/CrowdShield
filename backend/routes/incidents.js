const express = require('express');
const Incident = require('../models/Incident');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

router.get('/incidents', auth, async (req, res) => {
  try {
    const incidents = await Incident.find().sort({ timestamp: -1 });
    res.json(incidents);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/incidents', auth, upload.single('image'), async (req, res) => {
  try {
    const { zone_id, category, description, reportedBy } = req.body;
    const incident = await Incident.create({
      zone_id,
      category,
      description,
      reportedBy,
      image: req.file ? `/uploads/${req.file.filename}` : null,
    });
    req.app.get('io').emit('new_incident', incident);
    res.status(201).json(incident);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
