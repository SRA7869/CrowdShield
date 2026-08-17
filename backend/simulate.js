const Zone = require('./models/Zone');
const Alert = require('./models/Alert');
const DensityHistory = require('./models/DensityHistory');

function randomRisk() {
  const r = Math.random();
  if (r > 0.85) return 'high';
  if (r > 0.6) return 'medium';
  return 'low';
}

const ALERT_MESSAGES = [
  'Crowd density exceeding safe threshold',
  'Possible bottleneck forming near exit',
  'Sudden crowd surge detected',
  'Reverse flow detected against main direction',
];

async function tick(io) {
  try {
    const zones = await Zone.find();
    if (zones.length === 0) return;

    let totalPeople = 0;
    let totalDensitySum = 0;

    for (const zone of zones) {
      const density = parseFloat((Math.random() * 5).toFixed(1));
      const risk_level = randomRisk();
      const people_count = Math.floor(density * 200);

      zone.density = density;
      zone.risk_level = risk_level;
      zone.people_count = people_count;
      await zone.save();

      totalPeople += people_count;
      totalDensitySum += density;

      if (risk_level === 'high' && Math.random() > 0.5) {
        const alert = await Alert.create({
          zone_id: zone.zone_id,
          severity: risk_level,
          message: ALERT_MESSAGES[Math.floor(Math.random() * ALERT_MESSAGES.length)],
        });
        io.emit('new_alert', alert);
      }
    }

    const avgDensity = parseFloat((totalDensitySum / zones.length).toFixed(1));
    const historyPoint = await DensityHistory.create({ people: totalPeople, avgDensity });

    io.emit('zones_update', zones);
    io.emit('trend_update', historyPoint);
  } catch (err) {
    console.error('Simulation tick error:', err.message);
  }
}

function startSimulation(io) {
  tick(io);
  setInterval(() => tick(io), 15000);
}

module.exports = startSimulation;
