import { Server } from 'socket.io';
import env from '../config/env.js';
import { verifyToken } from '../utilities/jwt.js';

let ioInstance = null;

export function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin(origin, callback) {
        if (!origin || origin === env.clientUrl) return callback(null, true);
        if (env.nodeEnv === 'development' && /^http:\/\/(localhost|127\.0\.0\.1):517\d$/.test(origin)) {
          return callback(null, true);
        }
        return callback(new Error('CORS blocked'));
      },
      credentials: true,
    },
  });

  ioInstance.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Socket authentication required'));
    }
    try {
      const decoded = verifyToken(token);
      socket.userId = decoded.id;
      return next();
    } catch (_err) {
      return next(new Error('Invalid socket token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
  });

  return ioInstance;
}

export function emitToUser(userId, event, payload) {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId}`).emit(event, payload);
}
