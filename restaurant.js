const express = require('express');
const router = express.Router();
const Menu = require('../models/Menu');
const Table = require('../models/Table');
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');

// Menu routes + add a new menu item
router.get('/menu', async (req, res) =>  res.json(await Menu.find()));
router.post('/menu', async (req, res) =>  res.json(await Menu.create(req.body)));

// Table reserve karna - Logic  yahan hai
router.post('/tables/reserve', async (req, res) => {
    let table = await Table.findOne({ tableNumber: req.body.tableNumber });

    // Agar table pehle se database me nai hai to create kar do
    if (!table) {
        table = await Table.create({ tableNumber: req.body.tableNumber, isAvailable: false });
        return res.json({ message: "Table reserved successfully" });
    }
    if(!table.isAvailable)  return res.json({ message: "Table not available" });
    table.isAvailable = false;
    await table.save();
    res.json({ message: "Table reserved successfully" });
});
// Order lagna - Inventory auto update karna
router.post('/orders', async (req, res) => {
    try {
        const order = await Order.create(req.body);
        const items = req.body.items;
        if (Array.isArray(items)) {
            for (let itemName of items) {
                let name = typeof itemName === 'object' ? itemName.name : itemName;
                let qty = typeof itemName === 'object' && itemName.qty ? itemName.qty : 1;
                await Inventory.findOneAndUpdate(
                    { itemName: name },
                    { $inc: { quantity: -qty } }
                );
            }
        } else {
            await Inventory.findOneAndUpdate(
                { itemName: items },
                { $inc: { quantity: -1 } }
            );
        }
        res.json({ message: "Order Placed successfully + Inventory Updated", order });
    } catch (err) {
        res.json({ message: err.message });
    }
});
// Menu Edit Karna - PUT
router.put('/menu/:id', async (req, res) => {
    const updated = await Menu.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
});
// Menu Delete Karna - DELETE
router.delete('/menu/:id', async (req, res) => {
    await Menu.findByIdAndDelete(req.params.id);
    res.json({ message: "Menu item deleted successfully" });
});
router.get('/orders', async (req, res) =>  res.json(await Order.find()));

router.get('/tables', async (req, res) => {
    const tables = await Table.find();
    res.json(tables);
});

router.put('/tables/:id/unreserve', async (req, res) => {
    const updated = await Table.findByIdAndUpdate(req.params.id, { isAvailable: true }, { new: true });
    res.json(updated);
});
router.delete('/orders/:id', async (req, res) => {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: "Order deleted successfully" });
});

router.delete('/orders', async (req, res) => {
    await Order.deleteMany({});
    res.json({ message: "All orders deleted successfully" });
});
// Inventory routes
router.get('/inventory', async (req, res) => res.json(await Inventory.find()));
// Inventory me naya saman add karna
router.post('/inventory', async (req, res) => {
    try {
        const { itemName, quantity, minStock } = req.body;

        let item = await Inventory.findOne({ itemName: itemName });

        if (item) {
            item.quantity += quantity;
            item.minStock = minStock;
            await item.save();
            return res.json(item);
        } else {
            const newItem = await Inventory.create(req.body);
            return res.json(newItem);
        }
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});
router.delete('/inventory/:id', async( req, res) => {
    await Inventory.findByIdAndDelete(req.params.id);
    res.json({ message: "Inventory item deleted successfully" });
});
router.get('/inventory/low-stock', async (req, res) => {
    const all = await Inventory.find();
    const low = all.filter(i => i.quantity <= i.minStock);
    res.json({ message: "Low Stock Items", low });
});
const Reservation = require('../models/Reservation');

// Create Reservation
router.post('/reservations', async (req, res) => {
    try {
        const reservation = await Reservation.create(req.body);
        // Table ko bhi Reserved kar do
        let table = await Table.findOne({ tableNumber: req.body.tableNumber });
        if (!table) {
            await Table.create({ tableNumber: req.body.tableNumber, isAvailable: false });
        } else {
            await Table.findOneAndUpdate(
            { tableNumber: req.body.tableNumber },
            { isAvailable: false }
        );
    }
        res.status(201).json({ message: 'Reservation Booked Successfully', reservation });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Get All Reservations
router.get('/reservations', async (req, res) => {
    const reservations = await Reservation.find();
    res.json(reservations);
});
module.exports = router; 