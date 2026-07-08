import app from './app.js';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';

const PORT = config.port;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`TaskForge API server running on port ${PORT} in ${config.nodeEnv} mode`);
  });
});
