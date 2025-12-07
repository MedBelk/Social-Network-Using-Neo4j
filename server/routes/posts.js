const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const authMiddleware = require('../middleware/authMiddleware');

const upload = require('../middleware/upload');

router.post('/', authMiddleware, upload.single('image'), postController.createPost);
router.get('/user/:userId', postController.getUserPosts);
router.delete('/:postId', authMiddleware, postController.deletePost);

module.exports = router;
