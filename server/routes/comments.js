const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, commentController.createComment);
router.post('/:commentId/reply', authMiddleware, commentController.replyToComment);
router.get('/post/:postId', commentController.getCommentsByPost);
router.get('/user/:userId/received', commentController.getCommentsReceivedByUser);

module.exports = router;
