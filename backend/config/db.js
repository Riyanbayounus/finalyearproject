const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      console.warn('⚠️  MONGO_URI not set - MongoDB features will be unavailable');
      return;
    }
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('⚠️  MongoDB connection error:', err.message);
    console.warn('⚠️  Server will continue without MongoDB - some features may be unavailable');
    // Don't exit - allow server to run without MongoDB
  }
};

module.exports = connectDB;
