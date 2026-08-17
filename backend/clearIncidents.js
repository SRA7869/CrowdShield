require('dotenv').config();
const mongoose = require('mongoose');
const Incident = require('./models/Incident');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const result = await Incident.deleteMany({});
  console.log(`Deleted ${result.deletedCount} old incident(s).`);
  process.exit(0);
});
