const path = require('path');

// Preserve pre-existing test environment overrides
const initialEnv = process.env.NODE_ENV;
const initialMongoUri = process.env.MONGODB_URI;
const initialJwtSecret = process.env.JWT_SECRET;

require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config({ path: path.resolve(__dirname, '.env'), override: true });

if (initialEnv) process.env.NODE_ENV = initialEnv;
if (initialMongoUri) process.env.MONGODB_URI = initialMongoUri;
if (initialJwtSecret) process.env.JWT_SECRET = initialJwtSecret;

const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { connectDatabase } = require('./config/db');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, globalErrorHandler } = require('./middleware/errorHandler');
const apiRoutes = require('./routes');
const User = require('./models/User');
const Resume = require('./models/Resume');

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT || 5000);
const JWT_SECRET = process.env.JWT_SECRET || '';

let dbConnectPromise = null;
async function ensureDatabaseConnected() {
  if (mongoose.connection.readyState === 1) return;
  if (!dbConnectPromise) {
    dbConnectPromise = connectDatabase().catch((err) => {
      dbConnectPromise = null;
      throw err;
    });
  }
  await dbConnectPromise;
}

// Security & Parsing Middleware
app.use(helmet({ contentSecurityPolicy: false }));

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    return callback(new Error('Blocked by CORS policy'));
  },
  credentials: true,
}));

app.use(express.json({ limit: '2mb' }));
app.use('/api/', apiLimiter);

// Ensure serverless requests await MongoDB readiness without crashing module init
if (process.env.VERCEL) {
  app.use('/api/v1', async (req, res, next) => {
    if (req.path === '/health') return next();
    try {
      await ensureDatabaseConnected();
      return next();
    } catch (error) {
      console.error('Serverless DB connection error:', error.message);
      return res.status(503).json({
        error: { code: 'DB_UNAVAILABLE', message: 'Database connection unavailable.' },
      });
    }
  });
}

// API Endpoints
app.use('/api/v1', apiRoutes);

// Error Handling
app.use('/api', notFoundHandler);
app.use(globalErrorHandler);

async function startServer() {
  if (JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters.');
  await ensureDatabaseConnected();
  return app.listen(PORT, () => console.log(`Resume Builder API listening on port ${PORT}.`));
}

if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  startServer().catch((error) => {
    console.error('API startup failed:', error.message);
    process.exit(1);
  });
}

// Export Express app directly for Vercel serverless while preserving named properties for tests
app.app = app;
app.connectDatabase = connectDatabase;
app.ensureDatabaseConnected = ensureDatabaseConnected;
app.startServer = startServer;
app.User = User;
app.Resume = Resume;

module.exports = app;
