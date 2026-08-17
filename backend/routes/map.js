const express = require('express');
const Zone = require('../models/Zone');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/map', auth, async (req, res) => {
  try {
    const zones = await Zone.find();
    res.json(zones.map((z) => ({
      zone_id: z.zone_id,
      density: z.density,
      risk_level: z.risk_level,
      x: z.x,
      y: z.y,
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
