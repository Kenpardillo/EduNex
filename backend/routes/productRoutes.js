const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  getProductPrices,
} = require('../controllers/productController');

router.get('/', getAllProducts);
router.get('/:id/prices', getProductPrices);
router.get('/:id', getProductById);

module.exports = router;