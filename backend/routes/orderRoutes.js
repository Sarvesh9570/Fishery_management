const express = require('express');
const router = express.Router();
const { createOrder, getBuyerOrders } = require('../controllers/orderController');
const auth = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

router.post('/', auth, authorize(['buyer']), createOrder);
router.get('/', auth, authorize(['buyer']), getBuyerOrders);

module.exports = router;

