const express = require('express');
const router = express.Router();
const fineController = require('../controllers/fineController');
const authMiddleware = require('../middleware/auth');
const requireRole = require('../middleware/role');

router.use(authMiddleware);

router.post('/', requireRole('admin', 'staff'), fineController.issueFine);
router.get('/', fineController.getFines);
router.get('/:id', fineController.getFineById);
router.put('/:id', requireRole('admin', 'staff'), fineController.updateFine);

module.exports = router;
