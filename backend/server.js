const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const startSimulation = require('./simulate');
const startAIPipeline = require('./aiPipeline');

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL, methods: ['GET', 'POST'] },
});

app.set('io', io);
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use('/', require('./routes/auth'));
app.use('/', require('./routes/incidents'));
app.use('/', require('./routes/alerts'));
app.use('/', require('./routes/heatmap'));
app.use('/', require('./routes/dashboard'));
app.use('/', require('./routes/map'));
app.use('/', require('./routes/trends'));
app.use('/', require('./routes/risk-breakdown'));
app.use('/', require('./routes/announcement'));

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  // toggle in .env: USE_AI=true switches from fake random data to the real
  // YOLOv8 pipeline (make sure crowd_ai_service is running on AI_SERVICE_URL first)
  if (process.env.USE_AI === 'true') {
    startAIPipeline(io);
  } else {
    startSimulation(io);
  }
});
