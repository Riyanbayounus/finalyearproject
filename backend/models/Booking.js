const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  type: { type: String, required: true }, // 'flight' or 'hotel'
  travelerInfo: {
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
  },
  bookingSummary: {
    title: String, // e.g., "Flight to LHR"
    date: String,
    totalAmount: Number,
  },
  status: { type: String, default: 'Confirmed' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', BookingSchema);