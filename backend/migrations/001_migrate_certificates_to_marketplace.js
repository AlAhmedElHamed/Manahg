const Certificate = require('../models/certificate.model');
const MarketplaceItem = require('../models/marketplaceItem.model');
const MarketplaceCategory = require('../models/marketplaceCategory.model');
const MarketplaceVendor = require('../models/marketplaceVendor.model');
const User = require('../models/user.model');
const mongoose = require('mongoose');

/**
 * Migration: Migrate Certificates to Unified Marketplace
 * 
 * This migration script moves existing certificate marketplace data
 * to the new unified marketplace structure.
 */

class CertificateMarketplaceMigration {
  
  constructor() {
    this.migrationName = '001_migrate_certificates_to_marketplace';
    this.migrationDate = new Date();
    this.stats = {
      certificatesProcessed: 0,
      marketplaceItemsCreated: 0,
      vendorsCreated: 0,
      errors: []
    };
  }
  
  /**
   * Run the migration
   */
  async migrate() {
    try {
      console.log(`Starting migration: ${this.migrationName}`);
      console.log(`Migration date: ${this.migrationDate.toISOString()}`);
      
      // Ensure marketplace categories exist
      await this.ensureMarketplaceCategories();
      
      // Get all certificates that are listed in marketplace
      const listedCertificates = await Certificate.find({
        'marketplace.listed': true
      }).populate('user', 'name email');
      
      console.log(`Found ${listedCertificates.length} certificates listed in marketplace`);
      
      // Process each certificate
      for (const certificate of listedCertificates) {
        await this.migrateCertificate(certificate);
      }
      
      // Generate migration report
      await this.generateMigrationReport();
      
      console.log('Migration completed successfully!');
      return this.stats;
      
    } catch (error) {
      console.error('Migration failed:', error);
      this.stats.errors.push({
        type: 'MIGRATION_FAILED',
        message: error.message,
        timestamp: new Date()
      });
      throw error;
    }
  }
  
  /**
   * Ensure marketplace categories exist
   */
  async ensureMarketplaceCategories() {
    const certificateCategory = await MarketplaceCategory.findOne({
      name: 'Certificates'
    });
    
    if (!certificateCategory) {
      console.log('Marketplace categories not found. Please run the category seeder first.');
      throw new Error('Marketplace categories must be seeded before running this migration');
    }
    
    console.log('Marketplace categories verified');
  }
  
  /**
   * Migrate a single certificate to marketplace item
   */
  async migrateCertificate(certificate) {
    try {
      this.stats.certificatesProcessed++;
      
      // Get or create vendor profile
      const vendor = await this.getOrCreateVendor(certificate.user);
      
      // Get certificate category
      const category = await MarketplaceCategory.findOne({ name: 'Certificates' });
      const subcategory = await MarketplaceCategory.findOne({ 
        name: 'Course Completion',
        parentCategory: category._id 
      });
      
      // Create marketplace item
      const marketplaceItem = new MarketplaceItem({
        title: certificate.certificateDetails?.title || `${certificate.course?.title || 'Course'} Certificate`,
        description: this.generateCertificateDescription(certificate),
        shortDescription: `Certificate of completion for ${certificate.course?.title || 'course'}`,
        category: category.name,
        subcategory: subcategory?.name || 'Course Completion',
        itemType: 'certificate',
        itemReference: {
          id: certificate._id,
          model: 'Certificate'
        },
        vendor: {
          id: vendor.user,
          name: vendor.companyName || certificate.user?.name || 'Unknown Vendor',
          verified: vendor.verification?.status === 'verified'
        },
        pricing: {
          type: certificate.marketplace?.price > 0 ? 'one_time' : 'free',
          amount: certificate.marketplace?.price || 0,
          currency: certificate.marketplace?.currency || 'USD'
        },
        tags: this.generateCertificateTags(certificate),
        media: {
          images: certificate.certificateDetails?.templateUrl ? [
            {
              url: certificate.certificateDetails.templateUrl,
              alt: 'Certificate Template',
              isPrimary: true
            }
          ] : [],
          videos: [],
          documents: []
        },
        metrics: {
          views: certificate.marketplace?.viewCount || 0,
          salesCount: certificate.marketplace?.salesCount || 0,
          rating: 0,
          reviewCount: 0,
          revenue: (certificate.marketplace?.salesCount || 0) * (certificate.marketplace?.price || 0)
        },
        status: 'active',
        visibility: certificate.marketplace?.visibility || 'public',
        requirements: {
          technical: [],
          skills: certificate.course?.prerequisites || [],
          minimumLevel: 'beginner'
        },
        support: {
          documentation: certificate.certificateDetails?.verificationUrl,
          email: certificate.user?.email,
          responseTime: '48h'
        },
        seo: {
          metaTitle: `${certificate.certificateDetails?.title || 'Certificate'} - Professional Certification`,
          metaDescription: this.generateCertificateDescription(certificate).substring(0, 160),
          keywords: this.generateCertificateTags(certificate)
        },
        featured: false,
        trending: false,
        createdAt: certificate.marketplace?.listedDate || certificate.createdAt,
        updatedAt: certificate.updatedAt
      });
      
      await marketplaceItem.save();
      this.stats.marketplaceItemsCreated++;
      
      console.log(`Migrated certificate: ${certificate._id} -> ${marketplaceItem._id}`);
      
    } catch (error) {
      console.error(`Error migrating certificate ${certificate._id}:`, error.message);
      this.stats.errors.push({
        type: 'CERTIFICATE_MIGRATION_ERROR',
        certificateId: certificate._id,
        message: error.message,
        timestamp: new Date()
      });
    }
  }
  
  /**
   * Get or create vendor profile for user
   */
  async getOrCreateVendor(user) {
    let vendor = await MarketplaceVendor.findOne({ user: user._id });
    
    if (!vendor) {
      vendor = new MarketplaceVendor({
        user: user._id,
        companyName: user.name || 'Individual Vendor',
        description: `Professional educator and certificate provider`,
        businessInfo: {
          type: 'individual'
        },
        verification: {
          status: 'pending',
          level: 'basic'
        },
        stats: {
          totalListings: 0,
          totalSales: 0,
          totalRevenue: 0,
          averageRating: 0,
          totalReviews: 0
        },
        settings: {
          notifications: {
            newOrders: true,
            reviews: true,
            messages: true
          },
          publicProfile: true
        },
        status: 'active'
      });
      
      await vendor.save();
      this.stats.vendorsCreated++;
      
      console.log(`Created vendor profile for user: ${user._id}`);
    }
    
    return vendor;
  }
  
  /**
   * Generate description for certificate
   */
  generateCertificateDescription(certificate) {
    const courseName = certificate.course?.title || 'course';
    const issuer = certificate.issuer?.name || 'institution';
    
    return `Professional certificate of completion for ${courseName}. ` +
           `This certificate validates successful completion of all course requirements and ` +
           `demonstrates proficiency in the subject matter. Issued by ${issuer} and ` +
           `verified through blockchain technology for authenticity. ` +
           `${certificate.transferable ? 'This certificate is transferable and can be resold.' : 'This certificate is non-transferable.'}`;
  }
  
  /**
   * Generate tags for certificate
   */
  generateCertificateTags(certificate) {
    const tags = ['certificate', 'completion', 'professional'];
    
    if (certificate.course?.category) {
      tags.push(certificate.course.category.toLowerCase());
    }
    
    if (certificate.transferable) {
      tags.push('transferable');
    }
    
    if (certificate.blockchain?.verified) {
      tags.push('blockchain-verified');
    }
    
    if (certificate.marketplace?.tags) {
      tags.push(...certificate.marketplace.tags);
    }
    
    // Remove duplicates and limit to 10 tags
    return [...new Set(tags)].slice(0, 10);
  }
  
  /**
   * Generate migration report
   */
  async generateMigrationReport() {
    const report = {
      migrationName: this.migrationName,
      migrationDate: this.migrationDate,
      stats: this.stats,
      summary: {
        totalCertificatesProcessed: this.stats.certificatesProcessed,
        totalMarketplaceItemsCreated: this.stats.marketplaceItemsCreated,
        totalVendorsCreated: this.stats.vendorsCreated,
        totalErrors: this.stats.errors.length,
        successRate: this.stats.certificatesProcessed > 0 ? 
          ((this.stats.marketplaceItemsCreated / this.stats.certificatesProcessed) * 100).toFixed(2) + '%' : '0%'
      }
    };
    
    console.log('\n=== MIGRATION REPORT ===');
    console.log(`Migration: ${report.migrationName}`);
    console.log(`Date: ${report.migrationDate.toISOString()}`);
    console.log(`\nSummary:`);
    console.log(`- Certificates processed: ${report.summary.totalCertificatesProcessed}`);
    console.log(`- Marketplace items created: ${report.summary.totalMarketplaceItemsCreated}`);
    console.log(`- Vendors created: ${report.summary.totalVendorsCreated}`);
    console.log(`- Errors: ${report.summary.totalErrors}`);
    console.log(`- Success rate: ${report.summary.successRate}`);
    
    if (this.stats.errors.length > 0) {
      console.log('\nErrors:');
      this.stats.errors.forEach((error, index) => {
        console.log(`${index + 1}. ${error.type}: ${error.message}`);
        if (error.certificateId) {
          console.log(`   Certificate ID: ${error.certificateId}`);
        }
      });
    }
    
    console.log('\n========================\n');
    
    return report;
  }
  
  /**
   * Rollback migration (if needed)
   */
  async rollback() {
    try {
      console.log('Starting migration rollback...');
      
      // Remove all marketplace items that reference certificates
      const result = await MarketplaceItem.deleteMany({
        itemType: 'certificate',
        'itemReference.model': 'Certificate'
      });
      
      console.log(`Removed ${result.deletedCount} marketplace items`);
      
      // Note: We don't remove vendor profiles as they might be used by other items
      console.log('Rollback completed successfully!');
      
    } catch (error) {
      console.error('Rollback failed:', error);
      throw error;
    }
  }
}

/**
 * Run migration if called directly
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
    
    const migration = new CertificateMarketplaceMigration();
    
    // Check for rollback flag
    if (process.argv.includes('--rollback')) {
      return migration.rollback();
    } else {
      return migration.migrate();
    }
  })
  .then(() => {
    console.log('Operation completed');
    process.exit(0);
  })
  .catch(error => {
    console.error('Operation failed:', error);
    process.exit(1);
  });
}

module.exports = CertificateMarketplaceMigration;