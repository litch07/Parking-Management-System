const express = require('express');
const router = express.Router();
const slotController = require('../controllers/slotController');
const authMiddleware = require('../middleware/auth');
const requireRole = require('../middleware/role');

router.use(authMiddleware);

router.post('/', requireRole('admin'), slotController.createSlot);
router.get('/availability', slotController.getSlotAvailability);
router.get('/', slotController.getSlots);
router.get('/:id', slotController.getSlotById);
router.put('/:id', requireRole('admin'), slotController.updateSlot);
router.delete('/:id', requireRole('admin'), slotController.deleteSlot);

module.exports = router;
