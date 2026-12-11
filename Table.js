const mongoose = require('mongoose');
const TableSchema = new mongoose.Schema({
    tableNumber: Number,
    seats: Number,
    isAvailable: { type: Boolean, default: true }
});
module.exports = mongoose.model('Table', TableSchema);