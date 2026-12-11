const mongoose = require('mongoose');
const OrderSchema = new mongoose.Schema({
    customerName: String,
    items: [String],
    tableNumber: Number,
    totalPrice: Number,
    status: { type: String, default: 'Pending' }
}); 
module.exports = mongoose.model('Order', OrderSchema);