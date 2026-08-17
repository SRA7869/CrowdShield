const express = require('express');
const Zone = require('../models/Zone');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/dashboard', auth, async (req, res) => {
  try {
    const zones = await Zone.find();
    const total_people = zones.reduce((sum, z) => sum + z.people_count, 0);
    const active_zones = zones.length;
    const high_risk_zones = zones.filter((z) => z.risk_level === 'high').length;

    res.json({
      total_people,
      active_zones,
      high_risk_zones,
      zones: zones.map((z) => ({ zone_id: z.zone_id, density: z.density, risk_level: z.risk_level })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
