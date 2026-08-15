const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/auth');
const requireRole = require('../middleware/role');

router.use(authMiddleware);

router.get('/', notificationController.getNotifications);
router.put('/:id/read', notificationController.markAsRead);

// Admin triggered check for expiring permits
router.post('/check-expiring-permits', requireRole('admin'), notificationController.checkExpiringPermits);

module.exports = router;
