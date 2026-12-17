const express = require('express');
const router = express.Router();
const { getOverview, getUsers, getStores } = require('../controllers/adminController');
const sellerApplicationController = require('../controllers/sellerApplicationController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.get('/overview', authenticate, requireRole('admin'), getOverview);
router.get('/users', authenticate, requireRole('admin'), getUsers);
router.get('/stores', authenticate, requireRole('admin'), getStores);
router.get(
  '/seller-applications',
  authenticate,
  requireRole('admin'),
  sellerApplicationController.listApplications
);
router.patch(
  '/seller-applications/:applicationId',
  authenticate,
  requireRole('admin'),
  sellerApplicationController.reviewApplication
);

module.exports = router;