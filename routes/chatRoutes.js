const express = require('express');
const router = express.Router();
const {
  getMyMessages,
  sendMessage,
  markThreadRead,
  getAdminThreads,
  getThreadMessages,
  deleteMessage,
} = require('../controllers/chatController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/my', protect, getMyMessages);
router.post('/', protect, sendMessage);
router.put('/read', protect, markThreadRead);
router.get('/threads', protect, adminOnly, getAdminThreads);
router.get('/threads/:userId', protect, adminOnly, getThreadMessages);
router.delete('/:id', protect, deleteMessage);

module.exports = router;
