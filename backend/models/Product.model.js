// models/Product.model.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ProductSchema = new Schema({
    // [cite: 15-16]
    title: {
        type: String,
        required: [true, 'Tiêu đề là bắt buộc'],
        trim: true
    },
    // [cite: 22-23]
    description: {
        type: String,
        required: [true, 'Mô tả là bắt buộc']
    },
    // [cite: 28-29]
    price: {
        type: Number,
        required: [true, 'Giá là bắt buộc']
    },
    // [cite: 35-36]
    images: [{ // Mảng các URL của ảnh
        type: String,
        required: true
    }],
    // [cite: 43-44]
    category: {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    // [cite: 49-50]
    seller: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // [cite: 55-56]
    isAuction: {
        type: Boolean,
        default: false
    },
    // [cite: 62-63]
    auctionEndTime: {
        type: Date
    },
    // Thêm Tồn kho (tham chiếu từ Inventory [cite: 165])
    stock: {
        type: Number,
        required: [true, 'Số lượng tồn kho là bắt buộc'],
        default: 1
    }
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);