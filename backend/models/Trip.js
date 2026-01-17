const mongoose = require('mongoose');

const ItinerarySchema = new mongoose.Schema({
  userInput: {
    destination: String,
    days: Number,
    budget: Number,
    preferences: Object
  },
  generatedItinerary: Object,
  flights: Array,
  hotels: Array,
  attractions: Array,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Trip', ItinerarySchema);
