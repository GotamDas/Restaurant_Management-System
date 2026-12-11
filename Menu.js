const mongoose = require('mongoose');
const MenuSchema = new mongoose.Schema({
    name: String,
    price: Number,
    category: String,
    stock: Number
});
module.exports = mongoose.model('Menu', MenuSchema);