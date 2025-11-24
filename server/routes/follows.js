const express = require('express');
const router = express.Router();
const followController = require('../controllers/followController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, followController.createFollow);
router.post('/unfollow', authMiddleware, followController.unfollowUser);
router.get('/:userId/followers', followController.getFollowers);
router.get('/:userId/following', followController.getFollowing);
router.get('/:userId/mutual/:targetId', followController.getMutualFollows);

module.exports = router;
