'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { API_BASE_URL } from '../utils/api';

interface SocketContextType {
  socket: Socket | null;
  onlineUsers: Set<string>;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  onlineUsers: new Set(),
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const newSocket = io(API_BASE_URL);
      setSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('Connected to socket server');
        newSocket.emit('join', user.id);
      });

      // Receive initial list of online users
      newSocket.on('online_users', (userIds: (string | number)[]) => {
        console.log('Received online users:', userIds);
        setOnlineUsers(new Set(userIds.map(id => id.toString())));
      });

      // Listen for user status changes
      newSocket.on('user_status', ({ userId, status }: { userId: string | number, status: 'online' | 'offline' }) => {
        console.log('User status changed:', userId, status);
        setOnlineUsers(prev => {
          const newSet = new Set(prev);
          const idStr = userId.toString();
          if (status === 'online') {
            newSet.add(idStr);
          } else {
            newSet.delete(idStr);
          }
          return newSet;
        });
      });

      return () => {
        newSocket.disconnect();
      };
    } else {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};
