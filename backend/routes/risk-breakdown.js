const express = require('express');
const Zone = require('../models/Zone');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/risk-breakdown', auth, async (req, res) => {
  try {
    const zones = await Zone.find();
    const low = zones.filter((z) => z.risk_level === 'low').length;
    const medium = zones.filter((z) => z.risk_level === 'medium').length;
    const high = zones.filter((z) => z.risk_level === 'high').length;

    res.json([
      { name: 'Low', value: low },
      { name: 'Medium', value: medium },
      { name: 'High', value: high },
    ]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
