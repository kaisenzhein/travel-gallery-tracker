import mysql from 'mysql2';
import { writeFile } from 'node:fs/promises';
import { destinations } from '../data/destinations.js';
let sql = '-- Travel Gallery Tracker: sample Thailand destinations\n-- Import schema.sql first. This file keeps existing destination IDs unchanged.\nUSE travel_gallery_tracker;\n\n';
for (const d of destinations) {
  const values = [d.id, d.name, d.province, d.region, d.category_id, d.description, d.image_url, d.image_credit, d.image_source, JSON.stringify(d.highlights), d.featured ? 1 : 0];
  sql += `INSERT IGNORE INTO destinations (id,name,province,region,category_id,description,image_url,image_credit,image_source,highlights,featured) VALUES (${values.map(value => mysql.escape(value)).join(',')});\n`;
}
await writeFile(new URL('../sql/seed.sql', import.meta.url), sql);
console.log('sql/seed.sql generated.');
