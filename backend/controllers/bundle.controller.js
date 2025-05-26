const Bundle = require('../models/bundle.model');
const mongoose = require('mongoose');

/**
 * Controller for managing product bundles
 */
const bundleController = {
  /**
   * Get all bundles with filtering options
   */
  async getBundles(req, res) {
    try {
      const { 
        status, 
        featured, 
        limit = 10, 
        page = 1, 
        sortBy = 'createdAt', 
        sortOrder = 'desc',
        search
      } = req.query;
      
      const query = {};
      
      // Apply status filter if provided
      if (status) {
        query.status = status;
      }
      
      // Apply featured filter if provided
      if (featured === 'true') {
        query['display.featured'] = true;
      }
      
      // Apply search filter if provided
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }
      
      const sort = {};
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const bundles = await Bundle.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('courses.course', 'name slug thumbnail price')
        .populate('createdBy', 'name email');
      
      const total = await Bundle.countDocuments(query);
      
      res.status(200).json({
        bundles,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching bundles:', error);
      res.status(500).json({ message: 'Error fetching bundles', error: error.message });
    }
  },

  /**
   * Get bundle by ID or slug
   */
  async getBundle(req, res) {
    try {
      const { idOrSlug } = req.params;
      
      // Check if the parameter is an ObjectId or a slug
      const isObjectId = mongoose.Types.ObjectId.isValid(idOrSlug);
      
      const query = isObjectId 
        ? { _id: idOrSlug } 
        : { slug: idOrSlug };
      
      const bundle = await Bundle.findOne(query)
        .populate('courses.course', 'name slug description thumbnail price')
        .populate('createdBy', 'name email');
      
      if (!bundle) {
        return res.status(404).json({ message: 'Bundle not found' });
      }
      
      res.status(200).json(bundle);
    } catch (error) {
      console.error('Error fetching bundle:', error);
      res.status(500).json({ message: 'Error fetching bundle', error: error.message });
    }
  },

  /**
   * Create a new bundle
   */
  async createBundle(req, res) {
    try {
      const userId = req.user.id;
      const bundleData = req.body;
      
      // Validate required fields
      if (!bundleData.name || !bundleData.pricing || !bundleData.pricing.regularPrice) {
        return res.status(400).json({ 
          message: 'Bundle name and regular price are required' 
        });
      }
      
      // Create new bundle
      const bundle = new Bundle({
        ...bundleData,
        createdBy: userId,
        updatedBy: userId
      });
      
      await bundle.save();
      
      res.status(201).json(bundle);
    } catch (error) {
      console.error('Error creating bundle:', error);
      res.status(500).json({ message: 'Error creating bundle', error: error.message });
    }
  },

  /**
   * Update a bundle
   */
  async updateBundle(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      // Find the bundle
      const bundle = await Bundle.findById(id);
      
      if (!bundle) {
        return res.status(404).json({ message: 'Bundle not found' });
      }
      
      // Update fields
      Object.keys(updates).forEach(key => {
        if (key !== '_id' && key !== 'createdAt' && key !== 'createdBy') {
          if (key === 'courses' || key === 'products' || key === 'pricing' || 
              key === 'availability' || key === 'display' || key === 'seo') {
            bundle[key] = { ...bundle[key], ...updates[key] };
          } else {
            bundle[key] = updates[key];
          }
        }
      });
      
      // Update metadata
      bundle.updatedBy = userId;
      bundle.updatedAt = Date.now();
      
      await bundle.save();
      
      res.status(200).json(bundle);
    } catch (error) {
      console.error('Error updating bundle:', error);
      res.status(500).json({ message: 'Error updating bundle', error: error.message });
    }
  },

  /**
   * Delete a bundle
   */
  async deleteBundle(req, res) {
    try {
      const { id } = req.params;
      
      const result = await Bundle.findByIdAndDelete(id);
      
      if (!result) {
        return res.status(404).json({ message: 'Bundle not found' });
      }
      
      res.status(200).json({ message: 'Bundle deleted successfully' });
    } catch (error) {
      console.error('Error deleting bundle:', error);
      res.status(500).json({ message: 'Error deleting bundle', error: error.message });
    }
  },

  /**
   * Add a course to a bundle
   */
  async addCourseToBundle(req, res) {
    try {
      const { id } = req.params;
      const { courseId, sortOrder = 0 } = req.body;
      
      if (!courseId) {
        return res.status(400).json({ message: 'Course ID is required' });
      }
      
      // Find the bundle
      const bundle = await Bundle.findById(id);
      
      if (!bundle) {
        return res.status(404).json({ message: 'Bundle not found' });
      }
      
      // Check if course is already in the bundle
      const courseExists = bundle.courses.some(c => 
        c.course.toString() === courseId.toString()
      );
      
      if (courseExists) {
        return res.status(400).json({ message: 'Course already exists in this bundle' });
      }
      
      // Add the course
      bundle.courses.push({
        course: courseId,
        sortOrder
      });
      
      // Recalculate pricing if dynamic
      if (bundle.pricing.dynamicPricing) {
        await bundle.calculateTotalValue();
      }
      
      await bundle.save();
      
      res.status(200).json(bundle);
    } catch (error) {
      console.error('Error adding course to bundle:', error);
      res.status(500).json({ message: 'Error adding course to bundle', error: error.message });
    }
  },

  /**
   * Remove a course from a bundle
   */
  async removeCourseFromBundle(req, res) {
    try {
      const { id, courseId } = req.params;
      
      // Find the bundle
      const bundle = await Bundle.findById(id);
      
      if (!bundle) {
        return res.status(404).json({ message: 'Bundle not found' });
      }
      
      // Remove the course
      bundle.courses = bundle.courses.filter(c => 
        c.course.toString() !== courseId.toString()
      );
      
      // Recalculate pricing if dynamic
      if (bundle.pricing.dynamicPricing) {
        await bundle.calculateTotalValue();
      }
      
      await bundle.save();
      
      res.status(200).json(bundle);
    } catch (error) {
      console.error('Error removing course from bundle:', error);
      res.status(500).json({ message: 'Error removing course from bundle', error: error.message });
    }
  },

  /**
   * Add a product to a bundle
   */
  async addProductToBundle(req, res) {
    try {
      const { id } = req.params;
      const productData = req.body;
      
      if (!productData.name || !productData.price) {
        return res.status(400).json({ message: 'Product name and price are required' });
      }
      
      // Find the bundle
      const bundle = await Bundle.findById(id);
      
      if (!bundle) {
        return res.status(404).json({ message: 'Bundle not found' });
      }
      
      // Add the product
      bundle.products.push(productData);
      
      // Recalculate pricing if dynamic
      if (bundle.pricing.dynamicPricing) {
        await bundle.calculateTotalValue();
      }
      
      await bundle.save();
      
      res.status(200).json(bundle);
    } catch (error) {
      console.error('Error adding product to bundle:', error);
      res.status(500).json({ message: 'Error adding product to bundle', error: error.message });
    }
  },

  /**
   * Remove a product from a bundle
   */
  async removeProductFromBundle(req, res) {
    try {
      const { id, productIndex } = req.params;
      
      // Find the bundle
      const bundle = await Bundle.findById(id);
      
      if (!bundle) {
        return res.status(404).json({ message: 'Bundle not found' });
      }
      
      // Check if product index is valid
      if (productIndex < 0 || productIndex >= bundle.products.length) {
        return res.status(400).json({ message: 'Invalid product index' });
      }
      
      // Remove the product
      bundle.products.splice(productIndex, 1);
      
      // Recalculate pricing if dynamic
      if (bundle.pricing.dynamicPricing) {
        await bundle.calculateTotalValue();
      }
      
      await bundle.save();
      
      res.status(200).json(bundle);
    } catch (error) {
      console.error('Error removing product from bundle:', error);
      res.status(500).json({ message: 'Error removing product from bundle', error: error.message });
    }
  },

  /**
   * Update bundle pricing
   */
  async updateBundlePricing(req, res) {
    try {
      const { id } = req.params;
      const pricingData = req.body;
      
      // Find the bundle
      const bundle = await Bundle.findById(id);
      
      if (!bundle) {
        return res.status(404).json({ message: 'Bundle not found' });
      }
      
      // Update pricing fields
      if (pricingData.regularPrice !== undefined) {
        bundle.pricing.regularPrice = pricingData.regularPrice;
      }
      
      if (pricingData.salePrice !== undefined) {
        bundle.pricing.salePrice = pricingData.salePrice;
      }
      
      if (pricingData.dynamicPricing !== undefined) {
        bundle.pricing.dynamicPricing = pricingData.dynamicPricing;
      }
      
      if (pricingData.discountPercentage !== undefined) {
        bundle.pricing.discountPercentage = pricingData.discountPercentage;
      }
      
      if (pricingData.currency !== undefined) {
        bundle.pricing.currency = pricingData.currency;
      }
      
      // Recalculate pricing if dynamic
      if (bundle.pricing.dynamicPricing) {
        await bundle.calculateTotalValue();
      }
      
      await bundle.save();
      
      res.status(200).json(bundle);
    } catch (error) {
      console.error('Error updating bundle pricing:', error);
      res.status(500).json({ message: 'Error updating bundle pricing', error: error.message });
    }
  },

  /**
   * Update bundle status
   */
  async updateBundleStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status || !['draft', 'published', 'archived'].includes(status)) {
        return res.status(400).json({ message: 'Valid status is required' });
      }
      
      // Find and update the bundle
      const bundle = await Bundle.findByIdAndUpdate(
        id,
        { status, updatedAt: Date.now() },
        { new: true }
      );
      
      if (!bundle) {
        return res.status(404).json({ message: 'Bundle not found' });
      }
      
      res.status(200).json(bundle);
    } catch (error) {
      console.error('Error updating bundle status:', error);
      res.status(500).json({ message: 'Error updating bundle status', error: error.message });
    }
  }
};

module.exports = bundleController;
