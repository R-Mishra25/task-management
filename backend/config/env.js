import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

// Explicitly define required variables. 
// In production, failure to define these should trigger an immediate fail-fast.
const requiredInProduction = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL'];

if (isProduction) {
  const missing = requiredInProduction.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }
}

/**
 * Derives client URLs. 
 * Default to localhost only in non-production environments to prevent 
 * unintended CORS configurations.
 */
const getClientUrls = () => {
  const urls = new Set();

  const addUrls = (value) => {
    if (!value) return;
    value
      .split(',')
      .map((url) => url.trim())
      .filter(Boolean)
      .forEach((url) => urls.add(url));
  };

  addUrls(process.env.CLIENT_URL);
  addUrls(process.env.CLIENT_URLS);
  addUrls(process.env.FRONTEND_URL);
  addUrls(process.env.CORS_ORIGIN);

  if (urls.size > 0) {
    return [...urls];
  }

  if (isProduction) {
    throw new Error('CLIENT_URL must be defined in production.');
  }

  return ['http://localhost:5173', 'http://127.0.0.1:5173'];
};

const getBcryptSaltRounds = () => {
  const parsed = Number.parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
  if (!Number.isInteger(parsed) || parsed < 4 || parsed > 15) {
    return 10;
  }
  return parsed;
};

const getPositiveInt = (key, fallback) => {
  const parsed = Number.parseInt(process.env[key] || String(fallback), 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

export const config = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv,
  mongoUri: process.env.MONGO_URI,
  // Ensure development secrets are strictly for non-production environments
  jwtSecret: isProduction ? process.env.JWT_SECRET : (process.env.JWT_SECRET || 'dev_secret_change_me'),
  jwtExpiresIn: '7d',
  clientUrls: getClientUrls(),
  bcryptSaltRounds: getBcryptSaltRounds(),
  dbConnectTimeoutMs: getPositiveInt('DB_CONNECT_TIMEOUT_MS', 10000),
  dbServerSelectionTimeoutMs: getPositiveInt('DB_SERVER_SELECTION_TIMEOUT_MS', 5000),
  dbSocketTimeoutMs: getPositiveInt('DB_SOCKET_TIMEOUT_MS', 20000),
};