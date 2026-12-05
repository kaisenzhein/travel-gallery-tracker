import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';
import { destinations } from '../data/destinations.js';

// Run with npm run db:setup after configuring local MySQL or TiDB in .env.local.
async function setupDatabase() {
  const databaseName = process.env.DB_NAME || 'travel_gallery_tracker';
  if (!/^[a-zA-Z0-9_]+$/.test(databaseName)) {
    throw new Error('DB_NAME must contain only letters, numbers, and underscores.');
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    connectTimeout: 5000,
    // Only this setup script executes our trusted, multi-statement schema file.
    multipleStatements: true,
    ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: true } } : {}),
  });

  try {
    const schemaFile = await readFile(new URL('../sql/schema.sql', import.meta.url), 'utf8');
    await connection.query(schemaFile.replaceAll('travel_gallery_tracker', databaseName));
    const communitySchema = await readFile(new URL('../sql/community-upgrade.sql', import.meta.url), 'utf8');
    await connection.query(communitySchema);
    const [[count]] = await connection.query('SELECT COUNT(*) AS total FROM destinations');

    // Seed only an empty collection, so running setup again keeps the user's edits.
    if (Number(count.total) > 0) {
      console.log(`Database ready. Kept ${count.total} existing destinations unchanged.`);
      return;
    }

    await connection.beginTransaction();
    try {
      for (const destination of destinations) {
        await connection.execute(
          `INSERT INTO destinations (
            id, name, province, region, category_id, description,
            image_url, image_credit, image_source, highlights, featured
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            destination.id, destination.name, destination.province,
            destination.region, destination.category_id, destination.description,
            destination.image_url, destination.image_credit, destination.image_source,
            JSON.stringify(destination.highlights), destination.featured ? 1 : 0,
          ],
        );
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }

    console.log(`Database ready: ${destinations.length} Thailand destinations added.`);
  } finally {
    await connection.end();
  }
}

setupDatabase().catch((error) => {
  console.error(`Database setup failed (${error.code || error.message}).`);
  console.error('Check the DB_ settings in .env.local. For a local database, start MySQL in XAMPP.');
  process.exitCode = 1;
});
