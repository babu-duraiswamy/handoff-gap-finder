import { neon } from '@neondatabase/serverless';

// Created on demand, so the app can build without a database connection.
export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set. Add it to .env.local (or your Vercel project settings).');
  return neon(url);
}
