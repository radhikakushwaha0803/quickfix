const mongoose = require('mongoose');

const STATUSES = ['pending', 'confirmed', 'completed', 'rejected', 'cancelled'];

const bookingSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    date: { type: Date, required: [true, 'Booking date is required'] },
    address: { type: String, required: [true, 'Address is required'], trim: true },
    note: { type: String, trim: true },
    status: { type: String, enum: STATUSES, default: 'pending' },
    price: { type: Number, required: true }, // price at the time of booking
    reviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Booking = mongoose.model('Booking', bookingSchema);
Booking.STATUSES = STATUSES;
module.exports = Booking;
