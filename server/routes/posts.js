const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');

router.post('/', postController.createPost);
router.get('/user/:userId', postController.getUserPosts);

module.exports = router;
