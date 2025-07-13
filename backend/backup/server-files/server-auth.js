/**
 * CourseFunnels Authentication Server
 * 
 * This specialized server handles authentication-related endpoints only.
 * It can be used for dedicated authentication services or for testing
 * authentication flows in isolation.
 * 
 * This is not used in the main production environment.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
const connectMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/coursefunnels');
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
};

// Connect to database
connectMongoDB();

// API Routes
const authRoutes = require('./routes/auth.routes');

// Mount routes
app.use('/api/auth', authRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Auth server is running on port ${PORT}`);
});
