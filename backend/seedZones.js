require('dotenv').config();
const mongoose = require('mongoose');
const Zone = require('./models/Zone');

// area_sqm: real physical size of each zone in your venue — adjust to match reality
const ZONES = [
  { zone_id: 'Gate A', x: 10, y: 20, area_sqm: 60 },
  { zone_id: 'Gate B', x: 90, y: 20, area_sqm: 60 },
  { zone_id: 'Main Stage', x: 50, y: 50, area_sqm: 200 },
  { zone_id: 'Food Court', x: 20, y: 75, area_sqm: 120 },
  { zone_id: 'Exit North', x: 50, y: 8, area_sqm: 40 },
  { zone_id: 'Exit South', x: 50, y: 92, area_sqm: 40 },
];

const seedZones = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    for (const z of ZONES) {
      const existing = await Zone.findOne({ zone_id: z.zone_id });
      if (!existing) {
        await Zone.create({ ...z, density: 0, people_count: 0, risk_level: 'low', area_sqm: z.area_sqm });
        console.log('Created zone:', z.zone_id);
      } else {
        console.log('Zone already exists:', z.zone_id);
      }
    }

    console.log('Zone seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seedZones();
