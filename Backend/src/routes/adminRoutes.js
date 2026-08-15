const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/auth');
const requireRole = require('../middleware/role');

// All admin user-management endpoints are admin only
router.use(authMiddleware);
router.use(requireRole('admin'));

router.get('/users', adminController.getUsers);
router.put('/users/:id/status', adminController.updateUserStatus);
router.put('/users/:id/role', adminController.updateUserRole);

module.exports = router;
