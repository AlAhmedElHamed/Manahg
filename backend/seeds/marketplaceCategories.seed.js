const MarketplaceCategory = require('../models/marketplaceCategory.model');
const mongoose = require('mongoose');

/**
 * Marketplace Categories Seed Data
 * 
 * Creates initial marketplace categories for the unified marketplace
 */

const categories = [
  {
    name: 'Learning Content',
    slug: 'learning-content',
    description: 'Educational courses, tutorials, and learning materials',
    icon: 'book-open',
    color: '#3B82F6',
    parentCategory: null,
    displayOrder: 1,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Learning Content - Educational Courses & Tutorials',
    seoDescription: 'Discover high-quality educational courses, tutorials, and learning materials from verified instructors.',
    seoKeywords: ['courses', 'education', 'learning', 'tutorials', 'online learning']
  },
  {
    name: 'Certificates',
    slug: 'certificates',
    description: 'Professional certificates and digital credentials',
    icon: 'certificate',
    color: '#10B981',
    parentCategory: null,
    displayOrder: 2,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Professional Certificates - Digital Credentials',
    seoDescription: 'Browse and purchase professional certificates and digital credentials from verified institutions.',
    seoKeywords: ['certificates', 'credentials', 'professional', 'digital badges', 'certification']
  },
  {
    name: 'Tools & Integrations',
    slug: 'tools-integrations',
    description: 'Third-party tools, plugins, and API integrations',
    icon: 'puzzle-piece',
    color: '#8B5CF6',
    parentCategory: null,
    displayOrder: 3,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Tools & Integrations - Plugins & API Connections',
    seoDescription: 'Enhance your platform with powerful tools, plugins, and third-party integrations.',
    seoKeywords: ['tools', 'integrations', 'plugins', 'API', 'third-party', 'extensions']
  },
  {
    name: 'Design Assets',
    slug: 'design-assets',
    description: 'Templates, themes, graphics, and design resources',
    icon: 'palette',
    color: '#F59E0B',
    parentCategory: null,
    displayOrder: 4,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Design Assets - Templates, Themes & Graphics',
    seoDescription: 'Beautiful templates, themes, graphics, and design resources for your projects.',
    seoKeywords: ['templates', 'themes', 'graphics', 'design', 'assets', 'resources']
  },
  {
    name: 'Services',
    slug: 'services',
    description: 'Professional services and consulting',
    icon: 'user-tie',
    color: '#EF4444',
    parentCategory: null,
    displayOrder: 5,
    isActive: true,
    isFeatured: false,
    seoTitle: 'Professional Services - Consulting & Support',
    seoDescription: 'Connect with professional service providers for consulting, development, and support.',
    seoKeywords: ['services', 'consulting', 'professional', 'support', 'development']
  },
  
  // Subcategories for Learning Content
  {
    name: 'Online Courses',
    slug: 'online-courses',
    description: 'Complete online courses with structured curriculum',
    icon: 'graduation-cap',
    color: '#3B82F6',
    parentCategory: 'Learning Content',
    displayOrder: 1,
    isActive: true,
    isFeatured: true
  },
  {
    name: 'Video Tutorials',
    slug: 'video-tutorials',
    description: 'Step-by-step video tutorials and guides',
    icon: 'video',
    color: '#3B82F6',
    parentCategory: 'Learning Content',
    displayOrder: 2,
    isActive: true,
    isFeatured: false
  },
  {
    name: 'E-books & Guides',
    slug: 'ebooks-guides',
    description: 'Digital books, guides, and written materials',
    icon: 'book',
    color: '#3B82F6',
    parentCategory: 'Learning Content',
    displayOrder: 3,
    isActive: true,
    isFeatured: false
  },
  
  // Subcategories for Certificates
  {
    name: 'Course Completion',
    slug: 'course-completion',
    description: 'Certificates for completing courses and programs',
    icon: 'award',
    color: '#10B981',
    parentCategory: 'Certificates',
    displayOrder: 1,
    isActive: true,
    isFeatured: true
  },
  {
    name: 'Professional Certification',
    slug: 'professional-certification',
    description: 'Industry-recognized professional certifications',
    icon: 'shield-check',
    color: '#10B981',
    parentCategory: 'Certificates',
    displayOrder: 2,
    isActive: true,
    isFeatured: true
  },
  {
    name: 'Skill Badges',
    slug: 'skill-badges',
    description: 'Digital badges for specific skills and achievements',
    icon: 'badge-check',
    color: '#10B981',
    parentCategory: 'Certificates',
    displayOrder: 3,
    isActive: true,
    isFeatured: false
  },
  
  // Subcategories for Tools & Integrations
  {
    name: 'Learning Management',
    slug: 'learning-management',
    description: 'LMS tools and educational management systems',
    icon: 'academic-cap',
    color: '#8B5CF6',
    parentCategory: 'Tools & Integrations',
    displayOrder: 1,
    isActive: true,
    isFeatured: true
  },
  {
    name: 'Analytics & Reporting',
    slug: 'analytics-reporting',
    description: 'Analytics tools and reporting integrations',
    icon: 'chart-bar',
    color: '#8B5CF6',
    parentCategory: 'Tools & Integrations',
    displayOrder: 2,
    isActive: true,
    isFeatured: false
  },
  {
    name: 'Communication',
    slug: 'communication',
    description: 'Communication and collaboration tools',
    icon: 'chat',
    color: '#8B5CF6',
    parentCategory: 'Tools & Integrations',
    displayOrder: 3,
    isActive: true,
    isFeatured: false
  },
  {
    name: 'Payment Processing',
    slug: 'payment-processing',
    description: 'Payment gateways and financial integrations',
    icon: 'credit-card',
    color: '#8B5CF6',
    parentCategory: 'Tools & Integrations',
    displayOrder: 4,
    isActive: true,
    isFeatured: false
  },
  
  // Subcategories for Design Assets
  {
    name: 'Course Templates',
    slug: 'course-templates',
    description: 'Pre-designed course layouts and templates',
    icon: 'template',
    color: '#F59E0B',
    parentCategory: 'Design Assets',
    displayOrder: 1,
    isActive: true,
    isFeatured: true
  },
  {
    name: 'Website Themes',
    slug: 'website-themes',
    description: 'Complete website themes and designs',
    icon: 'desktop-computer',
    color: '#F59E0B',
    parentCategory: 'Design Assets',
    displayOrder: 2,
    isActive: true,
    isFeatured: true
  },
  {
    name: 'Graphics & Icons',
    slug: 'graphics-icons',
    description: 'Icons, illustrations, and graphic elements',
    icon: 'photograph',
    color: '#F59E0B',
    parentCategory: 'Design Assets',
    displayOrder: 3,
    isActive: true,
    isFeatured: false
  },
  {
    name: 'Presentation Templates',
    slug: 'presentation-templates',
    description: 'PowerPoint and presentation templates',
    icon: 'presentation-chart-bar',
    color: '#F59E0B',
    parentCategory: 'Design Assets',
    displayOrder: 4,
    isActive: true,
    isFeatured: false
  },
  
  // Subcategories for Services
  {
    name: 'Custom Development',
    slug: 'custom-development',
    description: 'Custom software and platform development',
    icon: 'code',
    color: '#EF4444',
    parentCategory: 'Services',
    displayOrder: 1,
    isActive: true,
    isFeatured: true
  },
  {
    name: 'Content Creation',
    slug: 'content-creation',
    description: 'Course content and educational material creation',
    icon: 'pencil-alt',
    color: '#EF4444',
    parentCategory: 'Services',
    displayOrder: 2,
    isActive: true,
    isFeatured: false
  },
  {
    name: 'Consulting',
    slug: 'consulting',
    description: 'Educational and technical consulting services',
    icon: 'user-group',
    color: '#EF4444',
    parentCategory: 'Services',
    displayOrder: 3,
    isActive: true,
    isFeatured: false
  },
  {
    name: 'Support & Maintenance',
    slug: 'support-maintenance',
    description: 'Technical support and platform maintenance',
    icon: 'support',
    color: '#EF4444',
    parentCategory: 'Services',
    displayOrder: 4,
    isActive: true,
    isFeatured: false
  }
];

/**
 * Seed marketplace categories
 */
async function seedMarketplaceCategories() {
  try {
    console.log('Starting marketplace categories seeding...');
    
    // Clear existing categories
    await MarketplaceCategory.deleteMany({});
    console.log('Cleared existing categories');
    
    // Create parent categories first
    const parentCategories = categories.filter(cat => !cat.parentCategory);
    const createdParents = await MarketplaceCategory.insertMany(parentCategories);
    console.log(`Created ${createdParents.length} parent categories`);
    
    // Create subcategories with proper parent references
    const subcategories = categories.filter(cat => cat.parentCategory);
    
    for (const subcat of subcategories) {
      const parentCat = createdParents.find(p => p.name === subcat.parentCategory);
      if (parentCat) {
        subcat.parentCategory = parentCat._id;
        await MarketplaceCategory.create(subcat);
      }
    }
    
    console.log(`Created ${subcategories.length} subcategories`);
    
    // Update parent categories with item counts (initially 0)
    await MarketplaceCategory.updateMany(
      { parentCategory: null },
      { $set: { itemCount: 0 } }
    );
    
    console.log('Marketplace categories seeding completed successfully!');
    
    // Display created categories
    const allCategories = await MarketplaceCategory.find()
      .populate('parentCategory', 'name')
      .sort({ displayOrder: 1 });
    
    console.log('\nCreated categories:');
    allCategories.forEach(cat => {
      const parentName = cat.parentCategory ? ` (under ${cat.parentCategory.name})` : '';
      console.log(`- ${cat.name}${parentName} [${cat.slug}]`);
    });
    
  } catch (error) {
    console.error('Error seeding marketplace categories:', error);
    throw error;
  }
}

/**
 * Run seeding if called directly
 */
if (require.main === module) {
  const mongoose = require('mongoose');
  
  // Connect to MongoDB
  mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/coursefunnels', {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => {
    console.log('Connected to MongoDB');
    return seedMarketplaceCategories();
  })
  .then(() => {
    console.log('Seeding completed');
    process.exit(0);
  })
  .catch(error => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });
}

module.exports = {
  seedMarketplaceCategories,
  categories
};