const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/auth');
const requireRole = require('../middleware/role');

// All report endpoints are admin only
router.use(authMiddleware);
router.use(requireRole('admin'));

router.get('/usage', reportController.getUsage);
router.get('/revenue', reportController.getRevenue);
router.get('/unpaid-fines', reportController.getUnpaidFines);
router.get('/occupancy', reportController.getOccupancy);

module.exports = router;
