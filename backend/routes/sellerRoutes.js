const express = require('express');
const router = express.Router();
const { getMyStore, updateListing } = require('../controllers/sellerController');
const sellerApplicationController = require('../controllers/sellerApplicationController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.get('/me', authenticate, requireRole('seller'), getMyStore);
router.put('/listings/:listingId', authenticate, requireRole('seller'), updateListing);
router.get('/applications/me', authenticate, sellerApplicationController.getMyApplication);
router.post('/applications', authenticate, sellerApplicationController.createApplication);

module.exports = router;