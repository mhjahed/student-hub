const express = require('express');
const router = express.Router();

const {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
  resolveConversation,
  getUnreadCount
} = require('../controllers/chatController');

const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.use(protect);

router.get('/conversations', getConversations);
router.post('/conversations', createConversation);
router.get('/conversations/:id/messages', getMessages);
router.post('/conversations/:id/messages', sendMessage);
router.put('/conversations/:id/resolve', authorize('admin', 'superadmin'), resolveConversation);
router.get('/unread-count', getUnreadCount);

module.exports = router;