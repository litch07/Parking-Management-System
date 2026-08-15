const express = require('express');
const router = express.Router();
const zoneController = require('../controllers/zoneController');
const authMiddleware = require('../middleware/auth');
const requireRole = require('../middleware/role');

router.use(authMiddleware);

router.post('/', requireRole('admin'), zoneController.createZone);
router.get('/', zoneController.getZones);
router.get('/:id', zoneController.getZoneById);
router.put('/:id', requireRole('admin'), zoneController.updateZone);
router.delete('/:id', requireRole('admin'), zoneController.deleteZone);

module.exports = router;
