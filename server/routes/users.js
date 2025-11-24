const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

const authMiddleware = require('../middleware/authMiddleware');

router.post('/', userController.createUser);
router.get('/', userController.getUsers);
router.get('/search', userController.searchUsers);
router.get('/:id', userController.getUser);
router.put('/:id', authMiddleware, userController.updateUser);

module.exports = router;
