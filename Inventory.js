const mongoose = require('mongoose');
const InventorySchema = new mongoose.Schema({
    itemName: String,
    quantity: Number,  
    unit: String,
    minStock: { type: Number, default: 5} 
});
module.exports = mongoose.model('Inventory', InventorySchema);