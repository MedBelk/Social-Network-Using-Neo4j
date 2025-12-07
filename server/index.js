const express = require('express');
const cors = require('cors');
const session = require('express-session');
const http = require('http');

const app = express();

// Trust proxy - Required for Railway/production environments
app.set('trust proxy', 1);

// CORS - Allow requests from the client service
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Session
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret',
  resave: false,
  saveUninitialized: false,
  proxy: true, // Trust the reverse proxy
  cookie: { 
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    domain: undefined // Don't restrict domain
  } 
}));

// API ROUTES
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const postRoutes = require('./routes/posts');
const followRoutes = require('./routes/follows');
const likeRoutes = require('./routes/likes');
const commentRoutes = require('./routes/comments');
const feedRoutes = require('./routes/feed');
const notificationRoutes = require('./routes/notifications');
const activityRoutes = require('./routes/activity');
const messageRoutes = require('./routes/messages');

app.use('/users', userRoutes);
app.use('/posts', postRoutes);
app.use('/follows', followRoutes);
app.use('/likes', likeRoutes);
app.use('/comments', commentRoutes);
app.use('/auth', authRoutes);
app.use('/feed', feedRoutes);
app.use('/notifications', notificationRoutes);
app.use('/activity', activityRoutes);
app.use('/messages', messageRoutes);

app.get('/api', (req, res) => {
    res.send("Welcome to the Social Network API");
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ---- 🔥 SOCKET.IO ---- //
const server = http.createServer(app);
const socketHandler = require('./socket');
socketHandler.init(server);

const PORT = process.env.PORT || 8080;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Client URL: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
});
