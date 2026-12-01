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
    ...(env.db.ssl ? { ssl: { rejectUnauthorized: false } } : {}),
  });

  try {
    await connection.query(schemaSql);
    console.log(`[DB Init] Schema applied successfully to "${env.db.database}".`);
  } catch (error) {
    if (error.code === 'ER_DBACCESS_DENIED_ERROR' || error.code === 'ER_SPECIFIC_ACCESS_DENIED_ERROR') {
      const tablesOnlySql = schemaSql
        .replace(/CREATE DATABASE[\s\S]*?;/i, '')
        .replace(/USE\s+`?[\w-]+`?;/i, '');
      await connection.changeUser({ database: env.db.database });
      await connection.query(tablesOnlySql);
      console.log(`[DB Init] Tables applied directly to existing database "${env.db.database}".`);
    } else {
      throw error;
    }
  } finally {
    await connection.end();
  }
}

initDatabase().catch((error) => {
  console.error('[DB Init] Failed:', error.message);
  process.exit(1);
});
