const mongoose = require('mongoose');
const User = require('./models/user.model');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/coursefunnels', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function addIsActiveField() {
  try {
    console.log('Adding isActive field to all users...');
    
    // Update all users to have isActive: true by default
    const result = await User.updateMany(
      { isActive: { $exists: false } }, // Only update users who don't have isActive field
      { $set: { isActive: true } }
    );
    
    console.log(`Updated ${result.modifiedCount} users with isActive: true`);
    
    // Verify the update
    const users = await User.find({}, 'email isActive').limit(10);
    console.log('\nSample users after update:');
    users.forEach(user => {
      console.log(`${user.email}: isActive = ${user.isActive}`);
    });
    
  } catch (error) {
    console.error('Error adding isActive field:', error);
  } finally {
    mongoose.connection.close();
  }
}

addIsActiveField();