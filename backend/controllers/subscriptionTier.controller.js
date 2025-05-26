const SubscriptionTier = require('../models/subscriptionTier.model');
const { TIERS } = require('../models/subscriptionTier.model');

/**
 * Controller for managing subscription tiers
 */
const subscriptionTierController = {
  /**
   * Initialize default subscription tiers
   */
  async initializeDefaultTiers() {
    try {
      // Check if tiers already exist
      const existingTiers = await SubscriptionTier.countDocuments();
      if (existingTiers > 0) {
        console.log('Subscription tiers already initialized');
        return;
      }

      // Create default tiers
      const defaultTiers = [
        {
          name: 'Free',
          slug: TIERS.FREE,
          description: 'Basic access to the platform with limited features',
          monthlyPrice: 0,
          annualPrice: 0,
          features: [
            { name: 'Access to free courses', included: true },
            { name: 'Limited course creation', included: true, limit: 1 },
            { name: 'Basic analytics', included: true },
            { name: 'Community access', included: true },
            { name: 'Email support', included: false },
            { name: 'Custom domain', included: false },
            { name: 'Advanced analytics', included: false },
            { name: 'Multiple instructors', included: false },
            { name: 'White labeling', included: false }
          ],
          allowedRoles: ['student'],
          maxStudents: 10,
          maxCourses: 1,
          maxFunnels: 1,
          maxStorage: 100, // 100 MB
          sortOrder: 1,
          trialDays: 0
        },
        {
          name: 'Basic',
          slug: TIERS.BASIC,
          description: 'Essential tools for course creators',
          monthlyPrice: 29,
          annualPrice: 290,
          features: [
            { name: 'Access to free courses', included: true },
            { name: 'Unlimited course creation', included: true },
            { name: 'Basic analytics', included: true },
            { name: 'Community access', included: true },
            { name: 'Email support', included: true },
            { name: 'Custom domain', included: false },
            { name: 'Advanced analytics', included: false },
            { name: 'Multiple instructors', included: false },
            { name: 'White labeling', included: false }
          ],
          allowedRoles: ['student', 'instructor'],
          maxStudents: 100,
          maxCourses: 10,
          maxFunnels: 5,
          maxStorage: 1024, // 1 GB
          sortOrder: 2,
          trialDays: 14
        },
        {
          name: 'Professional',
          slug: TIERS.PROFESSIONAL,
          description: 'Advanced features for growing businesses',
          monthlyPrice: 99,
          annualPrice: 990,
          features: [
            { name: 'Access to free courses', included: true },
            { name: 'Unlimited course creation', included: true },
            { name: 'Basic analytics', included: true },
            { name: 'Community access', included: true },
            { name: 'Email support', included: true },
            { name: 'Custom domain', included: true },
            { name: 'Advanced analytics', included: true },
            { name: 'Multiple instructors', included: true, limit: 5 },
            { name: 'White labeling', included: false }
          ],
          allowedRoles: ['student', 'instructor', 'manager'],
          maxStudents: 1000,
          maxCourses: 50,
          maxFunnels: 20,
          maxStorage: 10240, // 10 GB
          sortOrder: 3,
          trialDays: 14
        },
        {
          name: 'Enterprise',
          slug: TIERS.ENTERPRISE,
          description: 'Custom solutions for large organizations',
          monthlyPrice: 299,
          annualPrice: 2990,
          features: [
            { name: 'Access to free courses', included: true },
            { name: 'Unlimited course creation', included: true },
            { name: 'Basic analytics', included: true },
            { name: 'Community access', included: true },
            { name: 'Email support', included: true },
            { name: 'Custom domain', included: true },
            { name: 'Advanced analytics', included: true },
            { name: 'Multiple instructors', included: true },
            { name: 'White labeling', included: true }
          ],
          allowedRoles: ['student', 'instructor', 'manager', 'affiliate', 'admin'],
          maxStudents: null, // Unlimited
          maxCourses: null, // Unlimited
          maxFunnels: null, // Unlimited
          maxStorage: 102400, // 100 GB
          sortOrder: 4,
          trialDays: 30
        }
      ];

      // Insert default tiers
      await SubscriptionTier.insertMany(defaultTiers);
      console.log('Default subscription tiers initialized');
    } catch (error) {
      console.error('Error initializing subscription tiers:', error);
    }
  },

  /**
   * Get all subscription tiers
   */
  async getAllTiers(req, res) {
    try {
      const tiers = await SubscriptionTier.find({ isActive: true, isPublic: true })
        .sort({ sortOrder: 1 });
      
      res.status(200).json(tiers);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching subscription tiers', error: error.message });
    }
  },

  /**
   * Get a specific subscription tier by ID
   */
  async getTierById(req, res) {
    try {
      const tier = await SubscriptionTier.findById(req.params.id);
      
      if (!tier) {
        return res.status(404).json({ message: 'Subscription tier not found' });
      }
      
      res.status(200).json(tier);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching subscription tier', error: error.message });
    }
  },

  /**
   * Create a new subscription tier (admin only)
   */
  async createTier(req, res) {
    try {
      const newTier = new SubscriptionTier(req.body);
      const savedTier = await newTier.save();
      
      res.status(201).json(savedTier);
    } catch (error) {
      res.status(500).json({ message: 'Error creating subscription tier', error: error.message });
    }
  },

  /**
   * Update a subscription tier (admin only)
   */
  async updateTier(req, res) {
    try {
      const updatedTier = await SubscriptionTier.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      
      if (!updatedTier) {
        return res.status(404).json({ message: 'Subscription tier not found' });
      }
      
      res.status(200).json(updatedTier);
    } catch (error) {
      res.status(500).json({ message: 'Error updating subscription tier', error: error.message });
    }
  },

  /**
   * Delete a subscription tier (admin only)
   */
  async deleteTier(req, res) {
    try {
      const deletedTier = await SubscriptionTier.findByIdAndDelete(req.params.id);
      
      if (!deletedTier) {
        return res.status(404).json({ message: 'Subscription tier not found' });
      }
      
      res.status(200).json({ message: 'Subscription tier deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Error deleting subscription tier', error: error.message });
    }
  },

  /**
   * Compare subscription tiers
   */
  async compareTiers(req, res) {
    try {
      const tiers = await SubscriptionTier.find({ isActive: true, isPublic: true })
        .sort({ sortOrder: 1 });
      
      // Format the response for easy comparison
      const comparison = {
        tiers: tiers.map(tier => ({
          id: tier._id,
          name: tier.name,
          slug: tier.slug,
          monthlyPrice: tier.monthlyPrice,
          annualPrice: tier.annualPrice
        })),
        features: {}
      };
      
      // Collect all unique features across tiers
      const allFeatures = new Set();
      tiers.forEach(tier => {
        tier.features.forEach(feature => {
          allFeatures.add(feature.name);
        });
      });
      
      // Create comparison data for each feature
      allFeatures.forEach(featureName => {
        comparison.features[featureName] = {};
        
        tiers.forEach(tier => {
          const feature = tier.features.find(f => f.name === featureName);
          comparison.features[featureName][tier.slug] = feature ? 
            (feature.included ? (feature.limit ? `Yes (${feature.limit})` : 'Yes') : 'No') : 'No';
        });
      });
      
      res.status(200).json(comparison);
    } catch (error) {
      res.status(500).json({ message: 'Error comparing subscription tiers', error: error.message });
    }
  }
};

module.exports = subscriptionTierController;
