import http from 'http';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Server as SocketIOServer } from 'socket.io';
import app, { ensureDBReady, setSocketEnabled } from './app.js';
import { initCronJobs } from './utils/cronJob.js';
import { setSocketIO } from './utils/stockManager.js';
import { setInventorySocket } from './routes/inventoryRoutes.js';
import { setOrderSocket } from './routes/orderRoutes.js';
import { setAdminOrderSocket } from './routes/adminOrderRoutes.js';

const server = http.createServer(app);

// Setup Socket.IO for real-time WebSocket communication
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH']
  }
});

// Distribute socket instance across managers & controllers
setSocketEnabled(true);
setSocketIO(io);
setInventorySocket(io);
setOrderSocket(io);
setAdminOrderSocket(io);

io.on('connection', (socket) => {
  console.log(`🔌 Client connected to Socket.IO: ${socket.id}`);

  // Client joins admin room
  socket.on('join_admin', () => {
    socket.join('admin_room');
    console.log(`👨‍💼 Socket ${socket.id} joined admin_room`);
  });

  // Client subscribes to specific order tracking channel
  socket.on('join_order_room', (orderId) => {
    socket.join(`order_${orderId}`);
    console.log(`📦 Socket ${socket.id} joined tracking room order_${orderId}`);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistPath = path.join(__dirname, '..', 'frontend', 'dist');

// Serve static frontend in production if built
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
  console.log(`📦 Serving compiled frontend from ${frontendDistPath}`);
}

const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
  await ensureDBReady();
  initCronJobs();

  server.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🍕 SliceHaven Backend API Server running on port ${PORT}`);
    console.log(`📡 Real-time WebSocket Gateway active`);
    console.log(`⏰ Node-cron scheduled stock audit enabled`);
    console.log(`🌐 Base URL: http://localhost:${PORT}`);
    console.log(`=======================================================`);
  });
};

startServer();

export { app, server, io };
