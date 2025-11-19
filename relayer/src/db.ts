import Database from 'better-sqlite3';
import path from 'path';

/**
 * Get database instance
 * Shares the same database as the backend
 */
export function getDatabase(): Database.Database {
  const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../backend/db/miniquiz.db');
  return new Database(dbPath, { readonly: false });
}
