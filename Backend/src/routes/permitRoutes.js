const express = require('express');
const router = express.Router();
const permitController = require('../controllers/permitController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', permitController.createPermit);
router.get('/', permitController.getPermits);
router.get('/:id', permitController.getPermitById);
router.put('/:id/renew', permitController.renewPermit);
router.put('/:id/cancel', permitController.cancelPermit);

module.exports = router;
