const express = require('express');
const router = express.Router();
const likeController = require('../controllers/likeController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, likeController.createLike);
router.post('/unlike', authMiddleware, likeController.unlikePost);
router.get('/post/:postId', likeController.getLikesOnPost);
router.get('/user/:userId/received', likeController.getLikesReceivedByUser);

module.exports = router;
