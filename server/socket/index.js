const socketIO = require('socket.io');

let io;
const userSockets = new Map(); // Map<userId, socketId>

module.exports = {
  init: (server) => {
    io = socketIO(server, {
      cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
      }
    });

    io.on('connection', (socket) => {
      console.log('New client connected:', socket.id);

      // User joins with their ID
      socket.on('join', (userId) => {
        userSockets.set(userId, socket.id);
        console.log(`User ${userId} mapped to socket ${socket.id}`);
        
        // Broadcast user online status
        socket.broadcast.emit('user_status', { userId, status: 'online' });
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
    return userSockets.get(userId);
  },
  
  isUserOnline: (userId) => {
    return userSockets.has(userId);
  }
};
