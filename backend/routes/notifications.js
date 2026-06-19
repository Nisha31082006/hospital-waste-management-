const express = require('express');
const router = express.Router();
const { getAllNotifications, markAsRead, markAllRead, getUnreadCount } = require('../controllers/notificationController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);
router.get('/', getAllNotifications);
router.get('/unread-count', getUnreadCount);
router.patch('/:id/read', markAsRead);
router.patch('/mark-all-read', markAllRead);

module.exports = router;
