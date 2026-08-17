const express = require('express');
const Zone = require('../models/Zone');
const auth = require('../middleware/auth');
const router = express.Router();

const ROWS = 8;
const COLS = 12;

router.get('/heatmap', auth, async (req, res) => {
  try {
    const zones = await Zone.find();
    const cells = [];

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        let intensity = Math.random() * 0.1;

        for (const zone of zones) {
          const zRow = (zone.y / 100) * ROWS;
          const zCol = (zone.x / 100) * COLS;
          const dist = Math.sqrt((row - zRow) ** 2 + (col - zCol) ** 2);
          const falloff = Math.max(0, 1 - dist / 3.5);
          intensity += falloff * (zone.density / 5);
        }

        cells.push({ row, col, intensity: Math.min(1, parseFloat(intensity.toFixed(2))) });
      }
    }

    res.json(cells);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
