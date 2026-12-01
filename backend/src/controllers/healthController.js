import { checkDatabaseConnection } from '../config/db.js';

export async function getHealthStatus(req, res) {
  let dbStatus = 'disconnected';
  let dbError = null;

  try {
    await checkDatabaseConnection();
    dbStatus = 'connected';
  } catch (error) {
    dbError = error.code || error.message;
  }

  const healthy = dbStatus === 'connected';
  res.status(healthy ? 200 : 503).json({
    success: healthy,
    service: 'FindBack API',
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus,
      ...(dbError ? { error: dbError } : {}),
    },
  });
}
