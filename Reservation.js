const mongoose = require('mongoose');

const ReservationSchema = new mongoose.Schema({
    customerName: { type: String, required: true },
    phone: { type: String },
    tableNumber: { type: Number, required: true },
    date: { type: String, required: true},
    time: { type: String, required: true},
    guests: { type: Number, default: 2 },
    status: { type: String, default: 'Booked' } // Booked, Cancelled, Completed
}, { timesStamps: true });

module.exports = mongoose.model('Reservation', ReservationSchema);