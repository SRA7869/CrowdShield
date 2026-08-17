const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/announcement', auth, (req, res) => {
  try {
    const { message, zone } = req.body;
    req.app.get('io').emit('announcement', { message, zone, time: new Date() });
    res.json({ success: true, message: 'Announcement broadcast' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
