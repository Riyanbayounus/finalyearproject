require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Import routes
const generateTripRoutes = require('./routes/generateTrip');
const flightsRoutes = require('./routes/flights');
const hotelsRoutes = require('./routes/hotels');
const tripRoutes = require('./routes/tripRoutes'); 
const chatRoutes = require('./routes/chat');
const bookingRoutes = require('./routes/booking'); // ✅ 1. Import the new booking route

const app = express();

// ✅ CORS configuration
app.use(cors({
  origin: 'http://localhost:8080',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));

// Middleware
app.use(express.json({ limit: '1mb' }));

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/generateTrip', generateTripRoutes);
app.use('/api/flights', flightsRoutes);
app.use('/api/hotels', hotelsRoutes);
app.use('/api/trips', tripRoutes); 
app.use('/api/chat', chatRoutes); 
app.use('/api/bookings', bookingRoutes); // ✅ 2. Register the new booking route

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));