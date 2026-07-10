import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';

// Middleware & Routes
import { apiLimiter } from './middleware/rateLimiter.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import activityRoutes from './routes/activityRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

const app = express();

const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }

    const allowedOrigins = new Set(config.clientUrls);
    const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
    const isVercelOrigin = /^https:\/\/[-a-z0-9]+\.vercel\.app$/i.test(origin);
    const isRenderOrigin = /^https:\/\/[a-z0-9-]+\.onrender\.com$/i.test(origin);

    if (allowedOrigins.has(origin) || isLocalhost || isVercelOrigin || isRenderOrigin) {
      return callback(null, true);
    }

    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// Security & Parsing
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/', (_req, res) => {
  res.json({ status: 'ok', message: 'TaskForge API is running' });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/analytics', analyticsRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = config.port;

// Start Server
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`TaskForge API server running on port ${PORT} in ${config.nodeEnv} mode`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to database. Starting server in degraded mode.', err.message);
    app.listen(PORT, () => {
      console.log(`TaskForge API server running on port ${PORT} in ${config.nodeEnv} mode (database unavailable)`);
    });
  });