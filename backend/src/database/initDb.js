import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import pool, { assertDatabaseConfigured } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = await fs.readFile(schemaPath, 'utf8');

  try {
    assertDatabaseConfigured();
    await pool.query(schemaSql);
    console.log('[DB Init] PostgreSQL schema applied successfully.');
  } finally {
    await pool.end();
  }
}

initDatabase().catch((error) => {
  console.error('[DB Init] Failed:', error.message);
  process.exit(1);
});
