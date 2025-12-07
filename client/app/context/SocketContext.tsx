'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import io, { Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { API_BASE_URL, getConversations } from '../utils/api';

interface SocketContextType {
  socket: Socket | null;
  onlineUsers: Set<string>;
  unreadCount: number;
  refreshUnreadCount: () => Promise<void>;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  onlineUsers: new Set(),
  unreadCount: 0,
  refreshUnreadCount: async () => { },
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  const refreshUnreadCount = useCallback(async () => {
    if (!user) return;
    try {
      const res = await getConversations(user.id);
      const totalUnread = res.data.reduce((sum, conv) => sum + conv.unreadCount, 0);
      setUnreadCount(totalUnread);
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      refreshUnreadCount();

      const newSocket = io(API_BASE_URL);
      setSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('Connected to socket server');
        newSocket.emit('join', user.id);
      });

      // Receive initial list of online users
      newSocket.on('online_users', (userIds: (string | number)[]) => {
        setOnlineUsers(new Set(userIds.map(id => id.toString())));
      });

      // Listen for user status changes
      newSocket.on('user_status', ({ userId, status }: { userId: string | number, status: 'online' | 'offline' }) => {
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

      // Listen for new messages to update unread count
      newSocket.on('new_message', (message: any) => {
        if (message.fromUser && message.fromUser.id !== user.id) {
          setUnreadCount(prev => prev + 1);
        }
      });

      return () => {
        newSocket.disconnect();
      };
    } else {
      setUnreadCount(0);
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [user]); // Removed refreshUnreadCount from dependency array to avoid loops, though useCallback handles it.

  return (
    <SocketContext.Provider value={{ socket, onlineUsers, unreadCount, refreshUnreadCount }}>
      {children}
    </SocketContext.Provider>
  );
};
