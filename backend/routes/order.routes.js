// routes/order.routes.js
const express = require('express');
const router = express.Router();
const { createOrder,getMyOrders,getOrderById } = require('../controllers/order.controller');
const { protect } = require('../middleware/auth.middleware');

// Bảo vệ tất cả route
router.use(protect);

// API tạo đơn hàng
router.post('/', createOrder);

// API lấy lịch sử đơn hàng (PHẢI TRƯỚC /:id)
router.get('/myorders', getMyOrders);

// API lấy chi tiết đơn hàng (PHẢI SAU /myorders)
router.get('/:id', getOrderById);

module.exports = router;