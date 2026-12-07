const express = require('express');
const router = express.Router();
const { getMyStore, updateListing } = require('../controllers/sellerController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.get('/me', authenticate, requireRole('seller'), getMyStore);
router.put('/listings/:listingId', authenticate, requireRole('seller'), updateListing);

module.exports = router;