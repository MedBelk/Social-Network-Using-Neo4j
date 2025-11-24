const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, messageController.sendMessage);
router.get('/conversations/:userId', authMiddleware, messageController.getConversations);
router.get('/:userId/:otherUserId', authMiddleware, messageController.getMessages);
router.put('/:messageId/read', authMiddleware, messageController.markAsRead);
router.put('/conversation/:userId/:otherUserId/read', authMiddleware, messageController.markConversationAsRead);

module.exports = router;
