const socketIO = require('socket.io');

let io;
const userSockets = new Map(); // Map<userId (string), socketId>

module.exports = {
  init: (server) => {
    io = socketIO(server, {
      cors: {
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true
      }
    });

    io.on('connection', (socket) => {
      console.log('New client connected:', socket.id);

      // User joins with their ID
      socket.on('join', (userId) => {
        // Ensure userId is a string for consistent mapping
        const userIdStr = String(userId);
        userSockets.set(userIdStr, socket.id);
        console.log(`User ${userId} (type: ${typeof userId}) mapped to socket ${socket.id} as string key "${userIdStr}"`);
        console.log('Current userSockets map keys:', Array.from(userSockets.keys()));
        
        // Send current online users to the newly connected user
        const onlineUserIds = Array.from(userSockets.keys());
        socket.emit('online_users', onlineUserIds);
        
        // Broadcast to all other users that this user is now online
        socket.broadcast.emit('user_status', { userId: userIdStr, status: 'online' });
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
        
        // Find userId for this socket
        let disconnectedUserId = null;
        for (const [userId, socketId] of userSockets.entries()) {
          if (socketId === socket.id) {
            disconnectedUserId = userId;
            userSockets.delete(userId);
            break;
          }
        }

        if (disconnectedUserId) {
          console.log(`User ${disconnectedUserId} disconnected`);
          // Broadcast to all users that this user is now offline
          io.emit('user_status', { userId: disconnectedUserId, status: 'offline' });
        }
      });
    });

    return io;
  },

  getIO: () => {
    if (!io) {
      throw new Error('Socket.io not initialized!');
    }
    return io;
  },

  getUserSocket: (userId) => {
    // Ensure lookup uses string key
    const socketId = userSockets.get(String(userId));
    console.log(`Looking up socket for user ${userId} (as "${String(userId)}"): ${socketId ? 'Found' : 'Not Found'}`);
    return socketId;
  },
  
  isUserOnline: (userId) => {
    return userSockets.has(String(userId));
  },
  
  getOnlineUsers: () => {
    return Array.from(userSockets.keys());
  }
};
