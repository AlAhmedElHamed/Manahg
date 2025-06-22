/**
 * User Seed Script for CourseFunnels
 * 
 * Creates test users with different roles for development testing.
 */

// Import the User model
const User = require('../models/user.model');
const { ROLES } = User;

/**
 * Seeds the database with test users
 * @returns {Promise<Array>} Array of created user documents
 */
async function seedUsers() {
  try {
    console.log('Seeding users...');
    
    // Check if we already have users
    const existingCount = await User.countDocuments();
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing users, skipping user seeding`);
      return await User.find();
    }
    
    // Create admin user if none exists
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      await User.create({
        name: 'Admin User',
        email: 'admin@coursefunnels.com',
        password: 'admin123', // In production, use proper password hashing
        role: 'admin',
        isActive: true
      });
    }
    
    // Create test users for different roles
    const roles = ['instructor', 'student', 'affiliate', 'school_admin', 'superadmin'];
    const users = [];
    
    for (const role of roles) {
      for (let i = 1; i <= 5; i++) {
        const user = {
          name: `${role.charAt(0).toUpperCase() + role.slice(1)} ${i}`,
          email: `${role}${i}@example.com`,
          password: 'password123', // In production, use proper password hashing
          role: role,
          isActive: true,
          bio: `Test ${role} account for development`,
          avatar: `https://randomuser.me/api/portraits/${role === 'instructor' ? 'men' : 'women'}/${i}.jpg`
        };
        
        users.push(user);
      }
    }
    
    const createdUsers = await User.insertMany(users);
    console.log(`Created ${createdUsers.length} test users`);
    
    // Return all users including the admin
    return await User.find();
  } catch (error) {
    console.error('Error seeding users:', error);
    throw error;
  }
}

module.exports = seedUsers;
