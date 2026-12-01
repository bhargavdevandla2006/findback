import pg from 'pg';
import env from './env.js';

const { Pool } = pg;

pg.types.setTypeParser(pg.types.builtins.INT8, Number);

const pool = new Pool({
  ...(env.db.url ? { connectionString: env.db.url } : {}),
  max: 10,
  connectionTimeoutMillis: 10000,
  ...(env.db.ssl ? { ssl: { rejectUnauthorized: false } } : {}),
});

export function assertDatabaseConfigured() {
  if (!env.db.url) {
    throw new Error('DATABASE_URL is required to connect to PostgreSQL.');
  }
}

function prepareSql(sql) {
  let parameterIndex = 0;
  let preparedSql = sql
    .replace(/\?/g, () => `$${++parameterIndex}`)
    .replace(/\bLIKE\b/gi, 'ILIKE');

  if (/^\s*INSERT\b/i.test(preparedSql) && !/\bRETURNING\b/i.test(preparedSql)) {
    preparedSql = preparedSql.replace(/;\s*$/, '') + ' RETURNING id';
  }

  return preparedSql;
}

async function execute(executor, sql, params = []) {
  assertDatabaseConfigured();
  const result = await executor.query(prepareSql(sql), params);
  if (/^\s*(SELECT|WITH)\b/i.test(sql)) {
    return result.rows;
  }

  return {
    insertId: result.rows[0]?.id,
    affectedRows: result.rowCount,
  };
}

/**
 * Execute a parameterized SQL query against the PostgreSQL connection pool.
 */
export async function query(sql, params = []) {
  return execute(pool, sql, params);
}

/**
 * Run a multi-step callback inside an ACID PostgreSQL transaction.
 */
export async function withTransaction(callback) {
  assertDatabaseConfigured();
  const client = await pool.connect();
  const connection = {
    execute: async (sql, params = []) => [await execute(client, sql, params)],
  };

  try {
    await client.query('BEGIN');
    const result = await callback(connection);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Verify PostgreSQL connectivity.
 */
export async function checkDatabaseConnection() {
  assertDatabaseConfigured();
  await pool.query('SELECT 1');
  return true;
}

export default pool;
