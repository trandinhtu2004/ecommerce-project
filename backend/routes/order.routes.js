// routes/order.routes.js
const express = require('express');
const router = express.Router();
const { createOrder } = require('../controllers/order.controller');
const { protect } = require('../middleware/auth.middleware');

// Bảo vệ tất cả route
router.use(protect);

// API tạo đơn hàng
router.post('/', createOrder);

// (Thêm API lấy lịch sử đơn hàng sau)

module.exports = router;