const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.get('/summary', authenticate, requireRole('admin', 'seller'), analyticsController.getSummary);

module.exports = router;