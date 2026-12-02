import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB, { getDbStatus } from './config/db.js';

// Import Routes
import authRoutes from './routes/authRoutes.js';
import adminAuthRoutes from './routes/adminAuthRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import pizzaRoutes from './routes/pizzaRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminOrderRoutes from './routes/adminOrderRoutes.js';

dotenv.config();

const app = express();

let socketEnabled = false;
export function setSocketEnabled(enabled) {
  socketEnabled = Boolean(enabled);
}

let dbConnectPromise = null;
export async function ensureDBReady() {
  if (!dbConnectPromise) {
    dbConnectPromise = connectDB();
  }
  return dbConnectPromise;
}

// Normalize direct Netlify Function invocation paths to /api/*
app.use((req, res, next) => {
  if (req.url.startsWith('/.netlify/functions/api')) {
    req.url = req.url.replace(/^\/\.netlify\/functions\/api/, '/api') || '/api';
  }
  next();
});

// Configure CORS
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  process.env.URL,
  'http://localhost:5174',
  'http://localhost:3000',
  'http://127.0.0.1:5173'
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure database is initialized before handling API requests
app.use('/api', async (req, res, next) => {
  try {
    await ensureDBReady();
    next();
  } catch (err) {
    next(err);
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    db: getDbStatus(),
    socketEnabled,
    version: '1.0.0',
    platform: 'SliceHaven Gourmet Pizzeria & Inventory Engine'
  });
});

// Register API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/pizzas', pizzaRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin/orders', adminOrderRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

export default app;
