const express = require('express');
const DensityHistory = require('../models/DensityHistory');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/trends', auth, async (req, res) => {
  try {
    const history = await DensityHistory.find().sort({ time: -1 }).limit(24);
    const points = history.reverse().map((h) => ({
      time: new Date(h.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      people: h.people,
      avgDensity: h.avgDensity,
    }));
    res.json(points);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
