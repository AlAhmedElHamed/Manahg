/**
 * Script to check users in the database
 */

const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.development' });

// Explicitly require the User model
const User = require('./models/user.model');

// Connect to MongoDB
async function connectDB() {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coursefunnels';
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected for checking users');
    return true;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    return false;
  }
}

// Check users function
async function checkUsers() {
  try {
    const connected = await connectDB();
    if (!connected) {
      console.error('Failed to connect to database, aborting check');
      process.exit(1);
    }
    
    console.log('Checking users in database...');
    console.log('----------------------------');
    
    // Find all users
    const users = await User.find({});
    
    users.forEach(user => {
      console.log(`User: ${user.name} (${user.email})`);
      console.log(`Role: ${user.role}`);
      console.log(`isActive: ${user.isActive}`);
      console.log(`isVerified: ${user.isVerified}`);
      console.log('----------------------------');
    });
    
    // Close the database connection
    await mongoose.connection.close();
    console.log('Database connection closed');
    
  } catch (error) {
    console.error('Error checking users:', error);
    process.exit(1);
  }
}

// Run the check
checkUsers();
