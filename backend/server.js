// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // Tải biến môi trường từ file .env

const app = express();

// --- Middlewares (Phần mềm trung gian) ---
app.use(cors()); // Cho phép gọi API từ domain khác (frontend)
app.use(express.json()); // Giúp server đọc được dữ liệu JSON từ request

// --- Kết nối MongoDB ---
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('Kết nối MongoDB thành công!'))
.catch(err => console.error('Lỗi kết nối MongoDB:', err));

// --- Routes (Các tuyến đường API) ---
// Chúng ta sẽ định nghĩa API cho việc "Đăng ký" ở đây
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/products', require('./routes/product.routes.js')); // (MỚI)
app.use('/api/store', require('./routes/store.routes.js'));
app.use('/api/categories', require('./routes/category.routes.js'));
app.use('/api/cart', require('./routes/cart.routes.js'));
app.use('/api/address', require('./routes/address.routes.js'));
app.use('/api/orders', require('./routes/order.routes.js'));   // <-- THÊM DÒNG NÀY
app.use('/api/payment', require('./routes/payment.routes.js'));


// --- Khởi chạy Server ---
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`Server đang chạy trên cổng ${PORT}`);
});