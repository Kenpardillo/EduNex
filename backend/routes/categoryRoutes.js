const express = require('express');
const router = express.Router();
const { getAllCategories } = require('../controllers/productController');

router.get('/', getAllCategories);

module.exports = router;