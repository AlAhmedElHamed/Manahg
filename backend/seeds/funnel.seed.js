/**
 * Funnel Seed Script for CourseFunnels
 * 
 * Creates test marketing funnels for development testing.
 */

const Funnel = require('../models/Funnel');
const LandingPage = require('../models/LandingPage');

/**
 * Seeds the database with test marketing funnels
 * @param {Array} users - Array of user documents
 * @param {Object} courseData - Object containing courses data
 * @returns {Promise<Object>} Object containing created funnels and landing pages
 */
async function seedFunnels(users, courseData) {
  try {
    console.log('Seeding marketing funnels...');
    
    // Check if we already have funnels
    const existingCount = await Funnel.countDocuments();
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing funnels, skipping funnel seeding`);
      const funnels = await Funnel.find();
      const landingPages = await LandingPage.find();
      return { funnels, landingPages };
    }
    
    // Get instructor users
    const instructors = users.filter(user => user.role === 'instructor');
    const courses = courseData.courses || [];
    
    if (instructors.length === 0 || courses.length === 0) {
      console.log('No instructors or courses found, cannot create funnels');
      return { funnels: [], landingPages: [] };
    }
    
    const funnels = [];
    const landingPages = [];
    
    for (let i = 0; i < instructors.length; i++) {
      // Create 1-2 funnels per instructor
      const funnelCount = 1 + Math.floor(Math.random() * 2);
      
      for (let j = 1; j <= funnelCount; j++) {
        const courseIndex = (i + j) % courses.length;
        
        const funnel = {
          name: `Marketing Funnel ${j} for ${courses[courseIndex].title}`,
          description: `This is a test funnel for course ${courses[courseIndex].title}`,
          course: courses[courseIndex]._id,
          creator: instructors[i]._id,
          steps: [
            {
              name: 'Landing Page',
              type: 'landing',
              content: { title: 'Discover Our Course', description: 'Learn amazing skills' }
            },
            {
              name: 'Lead Magnet',
              type: 'lead_magnet',
              content: { title: 'Free Guide', description: 'Download our free guide' }
            },
            {
              name: 'Sales Page',
              type: 'sales',
              content: { title: 'Special Offer', description: 'Limited time discount' }
            }
          ],
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        funnels.push(funnel);
        
        // Create a landing page for each funnel
        landingPages.push({
          title: `Landing Page for ${courses[courseIndex].title}`,
          course: courses[courseIndex]._id,
          creator: instructors[i]._id,
          content: {
            headline: `Master ${courses[courseIndex].category} with our premium course`,
            subheadline: 'Learn from industry experts and advance your career',
            features: [
              'Comprehensive curriculum',
              'Hands-on projects',
              'Expert feedback',
              'Certificate of completion'
            ],
            callToAction: 'Enroll Now',
            testimonials: [
              {
                name: 'John Doe',
                comment: 'This course changed my career trajectory!',
                rating: 5
              },
              {
                name: 'Jane Smith',
                comment: 'The best online learning experience I\'ve had.',
                rating: 5
              }
            ]
          },
          isPublished: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
    }
    
    const createdFunnels = await Funnel.insertMany(funnels);
    console.log(`Created ${createdFunnels.length} test funnels`);
    
    const createdLandingPages = await LandingPage.insertMany(landingPages);
    console.log(`Created ${createdLandingPages.length} test landing pages`);
    
    return { 
      funnels: createdFunnels, 
      landingPages: createdLandingPages 
    };
  } catch (error) {
    console.error('Error seeding funnels:', error);
    throw error;
  }
}

module.exports = seedFunnels;
