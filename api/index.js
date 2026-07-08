import app from '../backend/app.js';
import { connectDB } from '../backend/config/db.js';

let dbPromise;

function ensureDbConnection() {
  if (!dbPromise) {
    dbPromise = connectDB();
  }

  return dbPromise;
}

export default async function handler(req, res) {
  await ensureDbConnection();
  return app(req, res);
}
