/**
 * School Seed Script for CourseFunnels
 * 
 * Creates test schools for development testing.
 */

const School = require('../models/school.model');

/**
 * Seeds the database with test schools
 * @param {Array} users - Array of user documents
 * @returns {Promise<Array>} Array of created school documents
 */
async function seedSchools(users) {
  try {
    console.log('Seeding schools...');
    
    // Check if we already have schools
    const existingCount = await School.countDocuments();
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing schools, skipping school seeding`);
      return await School.find();
    }
    
    // Get instructor users
    const instructors = users.filter(user => user.role === 'instructor');
    
    if (instructors.length === 0) {
      console.log('No instructors found, cannot create schools');
      return [];
    }
    
    // Create test schools
    const schools = [];
    for (let i = 1; i <= 3; i++) {
      schools.push({
        name: `Test School ${i}`,
        description: `This is a test school ${i} for development`,
        owner: instructors[i % instructors.length]._id,
        logo: `https://picsum.photos/seed/school${i}/200`,
        website: `https://school${i}.example.com`,
        isActive: true
      });
    }
    
    const createdSchools = await School.insertMany(schools);
    console.log(`Created ${createdSchools.length} test schools`);
    return createdSchools;
  } catch (error) {
    console.error('Error seeding schools:', error);
    throw error;
  }
}

module.exports = seedSchools;
