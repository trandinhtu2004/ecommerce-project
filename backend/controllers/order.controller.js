// controllers/order.controller.js
const Order = require('../models/Order.model');
const Product = require('../models/Product.model');
const Cart = require('../models/Cart.model');
const Address = require('../models/Address.model');
const mongoose = require('mongoose');
// @desc    Tạo đơn hàng mới
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
    const { addressId, paymentMethod } = req.body;
    const userId = req.user._id;

    // Chỉ dùng 1 khối try/catch
    try {
        // 1. Lấy Giỏ hàng và Địa chỉ
        const cart = await Cart.findOne({ user: userId }).populate('items.product');
        const address = await Address.findById(addressId);

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: 'Giỏ hàng trống.' });
        }
        if (!address || address.user.toString() !== userId.toString()) {
            return res.status(400).json({ message: 'Địa chỉ không hợp lệ.' });
        }

        // --- GỠ BỎ TRANSACTION ---
        // const session = await mongoose.startSession(); 
        // session.startTransaction();
        // (Chúng ta sẽ không dùng try/catch lồng nhau nữa)

        // 2. Kiểm tra tồn kho và chuẩn bị Order Items
        const orderItems = [];
        let itemsPrice = 0;

        for (const item of cart.items) {
            const product = item.product;
            if (product.stock < item.quantity) {
                // Ném lỗi này sẽ được khối try/catch lớn bắt lại
                throw new Error(`Sản phẩm "${product.title}" không đủ tồn kho.`);
            }
            
            // Trừ tồn kho
            product.stock -= item.quantity;
            await product.save(); // <-- GỠ { session }

            // Thêm vào order items
            orderItems.push({
                title: product.title,
                quantity: item.quantity,
                price: product.price,
                image: product.images[0] || 'default.jpg',
                product: product._id
            });
            
            // Tính tổng tiền hàng
            itemsPrice += product.price * item.quantity;
        }
        
        // 3. Tính tổng tiền (tạm thời phí ship là 0)
        const shippingPrice = 0.0;
        const totalPrice = itemsPrice + shippingPrice;
        
        // 4. Quyết định trạng thái đơn hàng
        const initialStatus = (paymentMethod === 'COD') 
            ? 'pending_confirmation' 
            : 'pending_payment';

        // 5. Tạo đơn hàng mới
        const order = new Order({
            buyer: userId,
            orderItems,
            shippingAddress: {
                fullName: address.fullName,
                phone: address.phone,
                street: address.street,
                city: address.city,
                country: address.country
            },
            paymentMethod,
            itemsPrice,
            shippingPrice,
            totalPrice,
            status: initialStatus
        });

        const createdOrder = await order.save(); // <-- GỠ { session }

        // 6. Xóa giỏ hàng
        await Cart.findOneAndUpdate({ user: userId }, { items: [] }); // <-- GỠ { session }

        // 7. GỠ BỎ TRANSACTION COMMIT
        // await session.commitTransaction();
        // session.endSession();
        
        // 8. Trả về đơn hàng đã tạo
        res.status(201).json(createdOrder);

    } catch (error) {
        // Khối catch này giờ sẽ bắt tất cả lỗi (bao gồm cả lỗi hết hàng)
        
        // 🐞 Log lỗi chi tiết
        console.error('Lỗi khi tạo đơn hàng (Không dùng Transaction):', error);
        res.status(400).json({ message: error.message || 'Không thể tạo đơn hàng.' });
    }
};

// @desc    Lấy lịch sử đơn hàng của user
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ buyer: req.user._id })
                                  .sort({ createdAt: -1 }); // Mới nhất lên đầu
        res.status(200).json(orders);
    } catch (error) {
        console.error('Lỗi khi lấy lịch sử đơn hàng:', error);
        res.status(500).json({ message: 'Lỗi máy chủ.' });
    }
};


// @desc    Lấy chi tiết 1 đơn hàng
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
                                 .populate('orderItems.product', 'images title'); // Lấy ảnh/tên gốc nếu cần
        
        if (!order) {
            return res.status(404).json({ message: 'Không tìm thấy đơn hàng.' });
        }
        
        // Bảo mật: Đảm bảo chỉ chủ đơn hàng mới xem được
        if (order.buyer.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Bạn không có quyền xem đơn hàng này.' });
        }
        
        res.status(200).json(order);

    } catch (error) {
        console.error('Lỗi khi lấy chi tiết đơn hàng:', error);
        res.status(500).json({ message: 'Lỗi máy chủ.' });
    }
};