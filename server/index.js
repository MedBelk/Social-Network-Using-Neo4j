const express = require('express');
const cors = require('cors');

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


app.use('/users', userRoutes);
app.use('/posts', postRoutes);
app.use('/follows', followRoutes);
app.use('/likes', likeRoutes);
app.use('/comments', commentRoutes);
app.use('/auth', authRoutes);
app.listen(4000, () => console.log('Backend server running on port 4000'));
