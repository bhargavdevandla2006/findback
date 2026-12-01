import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { TOKEN_STORAGE_KEY } from '../services/api';
import { fetchNotifications } from '../services/notificationService';

const SocketContext = createContext(null);

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function SocketProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestNotification, setLatestNotification] = useState(null);

  const refreshUnreadCount = useCallback(async () => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    try {
      const data = await fetchNotifications();
      setUnreadCount(data.unreadCount || 0);
    } catch (_err) {
      // Ignore transient load error
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setUnreadCount(0);
      setSocket(null);
      return undefined;
    }

    refreshUnreadCount();

    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return undefined;

    const client = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    client.on('notification:new', (notification) => {
      setLatestNotification(notification);
      setUnreadCount((prev) => prev + 1);
    });

    setSocket(client);

    return () => {
      client.disconnect();
      setSocket(null);
    };
  }, [isAuthenticated, user, refreshUnreadCount]);

  const value = useMemo(
    () => ({
      socket,
      unreadCount,
      setUnreadCount,
      latestNotification,
      refreshUnreadCount,
    }),
    [socket, unreadCount, latestNotification, refreshUnreadCount]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}
