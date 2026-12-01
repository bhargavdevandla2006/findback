import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import env from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  let schemaSql = await fs.readFile(schemaPath, 'utf8');

  if (env.db.database && env.db.database !== 'findback_db') {
    schemaSql = schemaSql.replaceAll('findback_db', env.db.database);
  }

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
  });

  try {
    await connection.query(schemaSql);
    console.log(`[DB Init] Schema applied successfully to "${env.db.database}".`);
  } finally {
    await connection.end();
  }
}

initDatabase().catch((error) => {
  console.error('[DB Init] Failed:', error.message);
  process.exit(1);
});
