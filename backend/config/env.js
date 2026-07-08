import dotenv from 'dotenv';

// Load local environment variables before reading process.env.
dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const requiredInProduction = ['MONGO_URI', 'JWT_SECRET'];

if (isProduction) {
  const missing = requiredInProduction.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }
}

const defaultClientUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : 'http://localhost:5173';

const clientUrls = (process.env.CLIENT_URL || defaultClientUrl)
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET || 'fallback_dev_secret_change_me',
  jwtExpiresIn: '7d',
  clientUrls,
};
