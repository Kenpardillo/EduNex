const express = require('express');
const router = express.Router();
const { getOverview, getUsers, getStores } = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.get('/overview', authenticate, requireRole('admin'), getOverview);
router.get('/users', authenticate, requireRole('admin'), getUsers);
router.get('/stores', authenticate, requireRole('admin'), getStores);

module.exports = router;