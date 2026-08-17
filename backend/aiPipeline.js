const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');

const Zone = require('./models/Zone');
const Alert = require('./models/Alert');
const DensityHistory = require('./models/DensityHistory');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8001';

// TODO: swap this for a real camera grab per zone (RTSP frame capture, uploaded
// snapshot, etc). For now it points at one static test image per zone so the
// pipeline can run end-to-end before your camera feeds are wired up.
const FRAME_SOURCE_DIR = path.join(__dirname, 'uploads', 'frames');

const ALERT_MESSAGES = {
  high: 'High risk: crowd density and stalled movement detected',
  medium: 'Elevated density or slow movement detected',
};

async function analyzeZone(zone) {
  const framePath = path.join(FRAME_SOURCE_DIR, `${zone.zone_id}.jpg`);

  if (!fs.existsSync(framePath)) {
    return null;
  }

  const form = new FormData();
  form.append('file', fs.createReadStream(framePath));
  form.append('area_sqm', zone.area_sqm);

  const { data } = await axios.post(
    `${AI_SERVICE_URL}/analyze/${zone.zone_id}`,
    form,
    { headers: form.getHeaders(), timeout: 10000 }
  );

  return data;
}

async function tick(io) {
  try {
    const zones = await Zone.find();
    if (zones.length === 0) return;

    let totalPeople = 0;
    let totalDensitySum = 0;
    let zonesWithData = 0;

    for (const zone of zones) {
      const result = await analyzeZone(zone);
      if (!result) continue;

      zone.density = result.density;
      zone.people_count = result.people_count;
      zone.risk_level = result.risk;
      await zone.save();

      totalPeople += result.people_count;
      totalDensitySum += result.density;
      zonesWithData += 1;

      if (result.risk === 'high' || result.risk === 'medium') {
        const alert = await Alert.create({
          zone_id: zone.zone_id,
          severity: result.risk,
          message: `${ALERT_MESSAGES[result.risk]} — ${result.recommendation[0]}`,
        });
        io.emit('new_alert', alert);
      }
    }

    if (zonesWithData > 0) {
      const avgDensity = parseFloat((totalDensitySum / zonesWithData).toFixed(1));
      const historyPoint = await DensityHistory.create({ people: totalPeople, avgDensity });
      io.emit('trend_update', historyPoint);
    }

    const freshZones = await Zone.find();
    io.emit('zones_update', freshZones);
  } catch (err) {
    console.error('AI tick error:', err.message);
  }
}

function startAIPipeline(io) {
  tick(io);
  setInterval(() => tick(io), 15000);
}

module.exports = startAIPipeline;
