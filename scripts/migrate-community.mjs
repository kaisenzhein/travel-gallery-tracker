import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';

// Run once before deploying the community upgrade. No existing tables are changed.
const database = process.env.DB_NAME || 'travel_gallery_tracker';
if (!/^[a-zA-Z0-9_]+$/.test(database)) throw new Error('Invalid DB_NAME.');
let connection;
try {
  connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '',
    database, multipleStatements: true, connectTimeout: 10000,
    ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: true } } : {}),
  });
  await connection.query(await readFile(new URL('../sql/community-upgrade.sql', import.meta.url), 'utf8'));
  console.log('Community upgrade ready: destination_requests, review_photos, community_limits.');
} catch (error) {
  console.error('Community migration failed:', error.code || 'connection error');
  process.exitCode = 1;
} finally { if (connection) await connection.end(); }

