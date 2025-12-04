const express = require('express');
const cors = require('cors');
const session = require('express-session');
const next = require('next');
const http = require('http');

const app = express();

// CORS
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
  cookie: { 
    secure: false,
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000
  } 
}));


// ---- 🔥 NEXT.JS SETUP (IMPORTANT) ---- //
const dev = process.env.NODE_ENV !== 'production';
const nextApp = next({ dev, dir: '../client' });
const handle = nextApp.getRequestHandler();


// ---- 🔥 START NEXT + EXPRESS ---- //
nextApp.prepare().then(() => {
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

    // ---- 🔥 SOCKET.IO ---- //
    const server = http.createServer(app);
    const socketHandler = require('./socket');
    socketHandler.init(server);

    // ---- 🔥 SERVE NEXT.JS FOR ALL OTHER ROUTES ---- //
    app.all('*', (req, res) => handle(req, res));

    const PORT = process.env.PORT || 8080;
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
