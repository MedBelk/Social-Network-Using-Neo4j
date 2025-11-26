const express = require('express');
const cors = require('cors');
const authMiddleware = require('./middleware/authMiddleware');
const app = express();
const session = require('express-session');

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // set to true in production
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  } 
}));

app.get('/', (req, res) => {
  res.send('Welcome to the Social Network API');
});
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

const http = require('http');
const socketHandler = require('./socket');

const server = http.createServer(app);
socketHandler.init(server);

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

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Backend server running on port ${PORT}`));
