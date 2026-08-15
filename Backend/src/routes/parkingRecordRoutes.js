const express = require('express');
const router = express.Router();
const parkingRecordController = require('../controllers/parkingRecordController');
const authMiddleware = require('../middleware/auth');

// All parking record routes require authentication
router.use(authMiddleware);

router.post('/check-in', parkingRecordController.checkIn);
router.get('/', parkingRecordController.getRecords);
router.get('/:id', parkingRecordController.getRecordById);
router.put('/:id/check-out', parkingRecordController.checkOut);

module.exports = router;
