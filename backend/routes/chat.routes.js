const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  sendMessage,
  getMessages,
  searchMessages,
  markAsRead
} = require('../controllers/chat.controller');

router.use(protect);

router.post('/send', sendMessage);
router.get('/:userId', getMessages);
router.get('/search', searchMessages);
router.put('/read/:messageId', markAsRead);

module.exports = router;