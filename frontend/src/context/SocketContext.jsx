import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let socketInstance = null;

    async function initRealtime() {
      try {
        const res = await fetch('/api/health');
        const health = await res.json();

        // Only open Socket.IO when server explicitly supports WebSockets (local Node server)
        if (!health?.socketEnabled) {
          if (isMounted) setIsConnected(true); // Live polling fallback active
          return;
        }
      } catch {
        // If health check fails on startup, allow polling fallback silently
        return;
      }

      if (!isMounted) return;

      socketInstance = io('/', {
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5,
        reconnectionDelay: 1500
      });

      socketInstance.on('connect', () => {
        console.log('⚡ Socket.IO Connected to Server:', socketInstance.id);
        if (isMounted) setIsConnected(true);
      });

      socketInstance.on('disconnect', () => {
        console.log('🔌 Socket.IO Disconnected');
        if (isMounted) setIsConnected(false);
      });

      socketInstance.on('connect_error', (err) => {
        console.warn('Socket connection error (polling fallback active):', err.message);
      });

      if (isMounted) setSocket(socketInstance);
    }

    initRealtime();

    return () => {
      isMounted = false;
      if (socketInstance) {
        socketInstance.disconnect();
      }
    };
  }, []);

  const joinOrderRoom = (orderId) => {
    if (socket && orderId) {
      socket.emit('join_order_room', orderId);
    }
  };

  const joinAdminRoom = () => {
    if (socket) {
      socket.emit('join_admin');
    }
  };

  return (
    <SocketContext.Provider value={{
      socket,
      isConnected,
      joinOrderRoom,
      joinAdminRoom
    }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
