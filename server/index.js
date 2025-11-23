const express = require('express');
const cors = require('cors');
const authMiddleware = require('./middleware/authMiddleware');
const app = express();
app.use(cors());
app.use(express.json());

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

app.use('/users', userRoutes);
app.use('/posts',authMiddleware, postRoutes);
app.use('/follows',authMiddleware, followRoutes);
app.use('/likes',authMiddleware, likeRoutes);
app.use('/comments',authMiddleware, commentRoutes);
app.use('/auth', authRoutes);
app.use('/feed', feedRoutes);
app.listen(4000, () => console.log('Backend server running on port 4000'));
