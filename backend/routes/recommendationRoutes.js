const express = require('express');
const {
  compareProductPrices,
  recommendProducts,
} = require('../controllers/recommendationController');

const router = express.Router();

router.post('/recommend', recommendProducts);
router.get('/compare', compareProductPrices);

module.exports = router;
