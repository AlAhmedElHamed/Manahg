/**
 * Analytics Seed Script for CourseFunnels
 * 
 * Creates test analytics data for development testing.
 */

// Import models
const Analytics = require('../models/analytics.model');

/**
 * Seeds the database with test analytics data
 * @param {Object} courseData - Object containing courses data
 * @param {Object} funnelData - Object containing funnels data
 * @returns {Promise<Array>} Array of created analytics documents
 */
async function seedAnalytics(courseData, funnelData) {
  try {
    console.log('Seeding analytics data...');
    
    // Check if we already have analytics data
    const existingCount = await Analytics.countDocuments();
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing analytics records, skipping analytics seeding`);
      return await Analytics.find();
    }
    
    const courses = courseData.courses || [];
    const funnels = funnelData?.funnels || [];
    
    if (courses.length === 0 && funnels.length === 0) {
      console.log('No courses or funnels found, cannot create analytics data');
      return [];
    }
    
    const analytics = [];
    
    // Course analytics
    for (const course of courses) {
      // Create analytics data for the last 30 days
      for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        analytics.push({
          type: 'course',
          entityId: course._id,
          date: date,
          metrics: {
            views: Math.floor(Math.random() * 100),
            enrollments: Math.floor(Math.random() * 10),
            completions: Math.floor(Math.random() * 5),
            revenue: Math.floor(Math.random() * 500)
          }
        });
      }
    }
    
    // Funnel analytics
    for (const funnel of funnels) {
      // Create analytics data for the last 30 days
      for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        analytics.push({
          type: 'funnel',
          entityId: funnel._id,
          date: date,
          metrics: {
            impressions: Math.floor(Math.random() * 200),
            clicks: Math.floor(Math.random() * 50),
            conversions: Math.floor(Math.random() * 10),
            revenue: Math.floor(Math.random() * 300)
          }
        });
      }
    }
    
    const createdAnalytics = await Analytics.insertMany(analytics);
    console.log(`Created ${createdAnalytics.length} test analytics records`);
    return createdAnalytics;
  } catch (error) {
    console.error('Error seeding analytics:', error);
    throw error;
  }
}

module.exports = seedAnalytics;
