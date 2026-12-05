import mysql from 'mysql2/promise';

// One connection pool is reused by API routes, including during development reloads.
const globalDatabase = globalThis;
export function getPool() {
  if (!globalDatabase.travelPool) {
    globalDatabase.travelPool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'travel_gallery_tracker',
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      dateStrings: true,
      charset: 'utf8mb4',
      ...(process.env.DB_SSL === 'true' ? {
        ssl: {
          rejectUnauthorized: true
        }
      } : {})
    });
  }
  return globalDatabase.travelPool;
}
// JOIN adds the category name; LEFT JOIN keeps places that have not been saved.
export const destinationSelect = `
  SELECT d.*, c.name AS category, t.status, t.visited_on, t.notes
  FROM destinations d
  JOIN categories c ON c.id = d.category_id
  LEFT JOIN travel_records t ON t.destination_id = d.id AND t.visitor_id = ?
`;
export function serializeDestination(row) {
  return {
    ...row,
    highlights: JSON.parse(row.highlights || '[]'),
    featured: Boolean(row.featured)
  };
}

// Commit related rows together; rollback protects existing data on any failure.
export async function transaction(work) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
