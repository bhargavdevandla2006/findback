import http from 'http';
import app from './app.js';
import env from './config/env.js';
import { checkDatabaseConnection } from './config/db.js';
import { initSocket } from './socket/socketHandler.js';

const server = http.createServer(app);
initSocket(server);

async function startServer() {
  server.listen(env.port, () => {
    console.log(`[FindBack] API + Socket.IO server listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  try {
    await checkDatabaseConnection();
    console.log(`[MySQL] Connected to database "${env.db.database}" on ${env.db.host}:${env.db.port}`);
  } catch (error) {
    console.warn(
      `[MySQL] Initial connection check failed (${error.code || error.message}). Verify .env and MySQL service.`
    );
  }
}

startServer();
