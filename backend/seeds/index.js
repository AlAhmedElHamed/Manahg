/**
 * Simple Database Seed Script for CourseFunnels
 * 
 * This script populates the database with minimal test data for development
 * after removing frontend mock data.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Explicitly require the User model
const User = require('../models/user.model');

// Connect to MongoDB
async function connectDB() {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coursefunnels';
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected for seeding');
    return true;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    return false;
  }
}

// Main seed function
async function seedDatabase() {
  try {
    const connected = await connectDB();
    if (!connected) {
      console.error('Failed to connect to database, aborting seed');
      process.exit(1);
    }
    
    console.log('Starting database seeding...');
    console.log('----------------------------');
    
    // Create or update superadmin user
    const superAdminUser = await User.findOne({ email: 'superadmin@coursefunnels.com' });
    
    // Hash the password
    const superAdminSalt = await bcrypt.genSalt(10);
    const superAdminHashedPassword = await bcrypt.hash('superadmin123', superAdminSalt);
    
    if (!superAdminUser) {
      await User.create({
        name: 'Super Admin',
        email: 'superadmin@coursefunnels.com',
        password: superAdminHashedPassword,
        role: 'superadmin',
        isActive: true,
        isVerified: true
      });
      console.log('Created superadmin user');
    } else {
      // Update existing user with hashed password
      superAdminUser.password = superAdminHashedPassword;
      superAdminUser.isVerified = true;
      superAdminUser.isActive = true;
      await superAdminUser.save();
      console.log('Updated superadmin user with hashed password');
    }
    
    // Create or update test admin user
    const adminUser = await User.findOne({ email: 'admin@coursefunnels.com' });
    
    // Hash the password
    const adminSalt = await bcrypt.genSalt(10);
    const adminHashedPassword = await bcrypt.hash('admin123', adminSalt);
    
    if (!adminUser) {
      await User.create({
        name: 'Admin User',
        email: 'admin@coursefunnels.com',
        password: adminHashedPassword,
        role: 'admin',
        isActive: true,
        isVerified: true
      });
      console.log('Created admin user');
    } else {
      // Update existing user with hashed password
      adminUser.password = adminHashedPassword;
      adminUser.isVerified = true;
      adminUser.isActive = true;
      await adminUser.save();
      console.log('Updated admin user with hashed password');
    }
    
    // Create or update test instructor
    const instructor = await User.findOne({ email: 'instructor@coursefunnels.com' });
    
    // Hash the password
    const instructorSalt = await bcrypt.genSalt(10);
    const instructorHashedPassword = await bcrypt.hash('password123', instructorSalt);
    
    if (!instructor) {
      await User.create({
        name: 'Test Instructor',
        email: 'instructor@coursefunnels.com',
        password: instructorHashedPassword,
        role: 'instructor',
        isActive: true,
        isVerified: true
      });
      console.log('Created instructor user');
    } else {
      // Update existing user with hashed password
      instructor.password = instructorHashedPassword;
      instructor.isVerified = true;
      instructor.isActive = true;
      await instructor.save();
      console.log('Updated instructor user with hashed password');
    }
    
    // Create or update test student
    const student = await User.findOne({ email: 'student@coursefunnels.com' });
    
    // Hash the password
    const studentSalt = await bcrypt.genSalt(10);
    const studentHashedPassword = await bcrypt.hash('password123', studentSalt);
    
    if (!student) {
      await User.create({
        name: 'Test Student',
        email: 'student@coursefunnels.com',
        password: studentHashedPassword,
        role: 'student',
        isActive: true,
        isVerified: true
      });
      console.log('Created student user');
    } else {
      // Update existing user with hashed password
      student.password = studentHashedPassword;
      student.isVerified = true;
      student.isActive = true;
      await student.save();
      console.log('Updated student user with hashed password');
    }
    
    // Create or update test affiliate
    const affiliate = await User.findOne({ email: 'affiliate@coursefunnels.com' });
    
    // Hash the password
    const affiliateSalt = await bcrypt.genSalt(10);
    const affiliateHashedPassword = await bcrypt.hash('password123', affiliateSalt);
    
    if (!affiliate) {
      await User.create({
        name: 'Test Affiliate',
        email: 'affiliate@coursefunnels.com',
        password: affiliateHashedPassword,
        role: 'affiliate',
        isActive: true,
        isVerified: true
      });
      console.log('Created affiliate user');
    } else {
      // Update existing user with hashed password
      affiliate.password = affiliateHashedPassword;
      affiliate.isVerified = true;
      affiliate.isActive = true;
      await affiliate.save();
      console.log('Updated affiliate user with hashed password');
    }
    
    // Create or update test school admin
    const schoolAdmin = await User.findOne({ email: 'schooladmin@coursefunnels.com' });
    
    // Hash the password
    const schoolAdminSalt = await bcrypt.genSalt(10);
    const schoolAdminHashedPassword = await bcrypt.hash('password123', schoolAdminSalt);
    
    if (!schoolAdmin) {
      await User.create({
        name: 'Test School Admin',
        email: 'schooladmin@coursefunnels.com',
        password: schoolAdminHashedPassword,
        role: 'school_admin',
        isActive: true,
        isVerified: true
      });
      console.log('Created school admin user');
    } else {
      // Update existing user with hashed password
      schoolAdmin.password = schoolAdminHashedPassword;
      schoolAdmin.isVerified = true;
      schoolAdmin.isActive = true;
      await schoolAdmin.save();
      console.log('Updated school admin user with hashed password');
    }
    
    console.log('----------------------------');
    console.log('Database seeding completed!');
    
    // Close the database connection
    await mongoose.connection.close();
    console.log('Database connection closed');
    
  } catch (error) {
    console.error('Error seeding database:', error);
    
    // Close the database connection
    try {
      await mongoose.connection.close();
      console.log('Database connection closed due to error');
    } catch (err) {
      console.error('Error closing database connection:', err);
    }
    
    process.exit(1);
  }
}

// Run the seed function if this script is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
