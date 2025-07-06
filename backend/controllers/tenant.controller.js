const Tenant = require('../models/tenant.model');
const Subscription = require('../models/subscription.model');
const User = require('../models/user.model');
const School = require('../models/school.model');
const mongoose = require('mongoose');
const { validationResult } = require('express-validator');

// Get all tenants with pagination and filtering
exports.getAllTenants = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, plan, search } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    
    // Build query based on filters
    const query = {};
    if (status) query.status = status;
    if (plan) query.plan = plan;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { domain: { $regex: search, $options: 'i' } },
        { contactEmail: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Execute query with pagination
    const tenants = await Tenant.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('subscriptionId', 'name price billingCycle');
    
    // Get total count for pagination
    const totalTenants = await Tenant.countDocuments(query);
    
    res.status(200).json({
      tenants,
      totalPages: Math.ceil(totalTenants / limitNum),
      currentPage: pageNum,
      totalTenants
    });
  } catch (error) {
    console.error('Error fetching tenants:', error);
    res.status(500).json({ message: 'Error fetching tenants', error: error.message });
  }
};

// Get tenant by ID
exports.getTenantById = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id)
      .populate('subscriptionId', 'name price billingCycle');
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    res.status(200).json(tenant);
  } catch (error) {
    console.error('Error fetching tenant:', error);
    res.status(500).json({ message: 'Error fetching tenant', error: error.message });
  }
};

// Get tenant form data (for creating or editing)
exports.getTenantFormData = async (req, res) => {
  try {
    // Get available subscription plans for dropdown
    const subscriptionPlans = await Subscription.find({ status: 'active' })
      .select('name price billingCycle features');
    
    // Get available admin users for dropdown
    const adminUsers = await User.find({ role: { $in: ['admin', 'schoolAdmin'] } })
      .select('_id firstName lastName email role');
    
    // If editing, get current tenant data
    let currentTenant = null;
    if (req.params.id) {
      currentTenant = await Tenant.findById(req.params.id);
      if (!currentTenant) {
        return res.status(404).json({ message: 'Tenant not found' });
      }
    }
    
    // Get available countries for dropdown
    const countries = [
      { code: 'US', name: 'United States' },
      { code: 'CA', name: 'Canada' },
      { code: 'GB', name: 'United Kingdom' },
      { code: 'AU', name: 'Australia' },
      { code: 'DE', name: 'Germany' },
      { code: 'FR', name: 'France' },
      // Add more countries as needed
    ];
    
    // Get status options
    const statusOptions = [
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' },
      { value: 'pending', label: 'Pending' },
      { value: 'suspended', label: 'Suspended' }
    ];
    
    // Get plan options
    const planOptions = [
      { value: 'free', label: 'Free' },
      { value: 'basic', label: 'Basic' },
      { value: 'premium', label: 'Premium' },
      { value: 'enterprise', label: 'Enterprise' }
    ];
    
    res.status(200).json({
      subscriptionPlans,
      adminUsers,
      currentTenant,
      countries,
      statusOptions,
      planOptions
    });
  } catch (error) {
    console.error('Error fetching tenant form data:', error);
    res.status(500).json({ message: 'Error fetching tenant form data', error: error.message });
  }
};

// Validate tenant domain availability
exports.checkDomainAvailability = async (req, res) => {
  try {
    const { domain, tenantId } = req.query;
    
    if (!domain) {
      return res.status(400).json({ message: 'Domain is required' });
    }
    
    // Build query to check domain availability
    const query = { domain: domain.toLowerCase() };
    
    // If updating existing tenant, exclude current tenant from check
    if (tenantId) {
      query._id = { $ne: tenantId };
    }
    
    const existingTenant = await Tenant.findOne(query);
    
    if (existingTenant) {
      return res.status(200).json({ 
        available: false, 
        message: 'Domain is already in use' 
      });
    }
    
    res.status(200).json({ 
      available: true, 
      message: 'Domain is available' 
    });
  } catch (error) {
    console.error('Error checking domain availability:', error);
    res.status(500).json({ message: 'Error checking domain availability', error: error.message });
  }
};

// Validate tenant before delete
exports.validateTenantDelete = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid tenant ID' });
    }
    
    const tenant = await Tenant.findById(id);
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    // Check if tenant has associated schools
    const schoolCount = await School.countDocuments({ tenantId: id });
    
    // Check if tenant has associated users
    const userCount = await User.countDocuments({ tenantId: id });
    
    // Get tenant details for confirmation
    const tenantDetails = {
      name: tenant.name,
      domain: tenant.domain,
      status: tenant.status,
      plan: tenant.plan,
      createdAt: tenant.createdAt,
      associatedSchools: schoolCount,
      associatedUsers: userCount,
      hasDependencies: schoolCount > 0 || userCount > 0
    };
    
    res.status(200).json({
      tenant: tenantDetails,
      canDelete: true, // The frontend will handle showing warnings based on dependencies
      warnings: []
    });
  } catch (error) {
    console.error('Error validating tenant delete:', error);
    res.status(500).json({ message: 'Error validating tenant delete', error: error.message });
  }
};

// Update tenant status
exports.updateTenantStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status || !['active', 'inactive', 'pending', 'suspended'].includes(status)) {
      return res.status(400).json({ message: 'Valid status is required' });
    }
    
    const tenant = await Tenant.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    );
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    res.status(200).json({ 
      tenant,
      message: `Tenant status updated to ${status}` 
    });
  } catch (error) {
    console.error('Error updating tenant status:', error);
    res.status(500).json({ message: 'Error updating tenant status', error: error.message });
  }
};

// Get tenant theme settings
exports.getTenantTheme = async (req, res) => {
  try {
    const { id } = req.params;
    
    const tenant = await Tenant.findById(id).select('theme');
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    res.status(200).json(tenant.theme);
  } catch (error) {
    console.error('Error fetching tenant theme:', error);
    res.status(500).json({ message: 'Error fetching tenant theme', error: error.message });
  }
};

// Update tenant theme
exports.updateTenantTheme = async (req, res) => {
  try {
    const { id } = req.params;
    const { primaryColor, secondaryColor, logoUrl } = req.body;
    
    // Validate color formats (hex color codes)
    const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    if (primaryColor && !hexColorRegex.test(primaryColor)) {
      return res.status(400).json({ message: 'Invalid primary color format' });
    }
    if (secondaryColor && !hexColorRegex.test(secondaryColor)) {
      return res.status(400).json({ message: 'Invalid secondary color format' });
    }
    
    // Build update object
    const themeUpdate = {};
    if (primaryColor) themeUpdate['theme.primaryColor'] = primaryColor;
    if (secondaryColor) themeUpdate['theme.secondaryColor'] = secondaryColor;
    if (logoUrl) themeUpdate['theme.logoUrl'] = logoUrl;
    
    const tenant = await Tenant.findByIdAndUpdate(
      id,
      { $set: themeUpdate },
      { new: true }
    );
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    res.status(200).json({ 
      theme: tenant.theme,
      message: 'Tenant theme updated successfully' 
    });
  } catch (error) {
    console.error('Error updating tenant theme:', error);
    res.status(500).json({ message: 'Error updating tenant theme', error: error.message });
  }
};

// Create new tenant
exports.createTenant = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    // Check if domain is already in use
    const existingTenant = await Tenant.findOne({ domain: req.body.domain });
    if (existingTenant) {
      return res.status(400).json({ message: 'Domain is already in use' });
    }
    
    // Create new tenant
    const tenant = new Tenant(req.body);
    await tenant.save();
    
    res.status(201).json(tenant);
  } catch (error) {
    console.error('Error creating tenant:', error);
    res.status(500).json({ message: 'Error creating tenant', error: error.message });
  }
};

// Update tenant
exports.updateTenant = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    // Check if domain is already in use by another tenant
    if (req.body.domain) {
      const existingTenant = await Tenant.findOne({ 
        domain: req.body.domain,
        _id: { $ne: req.params.id }
      });
      
      if (existingTenant) {
        return res.status(400).json({ message: 'Domain is already in use' });
      }
    }
    
    // Update tenant
    const tenant = await Tenant.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    res.status(200).json(tenant);
  } catch (error) {
    console.error('Error updating tenant:', error);
    res.status(500).json({ message: 'Error updating tenant', error: error.message });
  }
};

// Delete tenant
exports.deleteTenant = async (req, res) => {
  try {
    const tenant = await Tenant.findByIdAndDelete(req.params.id);
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    res.status(200).json({ message: 'Tenant deleted successfully' });
  } catch (error) {
    console.error('Error deleting tenant:', error);
    res.status(500).json({ message: 'Error deleting tenant', error: error.message });
  }
};

// Get tenant dashboard overview
exports.getTenantDashboard = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id);
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    // Get tenant statistics
    const stats = await tenant.getStats();
    
    // Get subscription details
    let subscription = null;
    if (tenant.subscriptionId) {
      subscription = await Subscription.findById(tenant.subscriptionId);
    }
    
    // Return dashboard data
    res.status(200).json({
      tenant,
      stats,
      subscription
    });
  } catch (error) {
    console.error('Error fetching tenant dashboard:', error);
    res.status(500).json({ message: 'Error fetching tenant dashboard', error: error.message });
  }
};

// Update tenant status
exports.updateTenantStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['active', 'inactive', 'pending', 'suspended'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }
    
    const tenant = await Tenant.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    res.status(200).json(tenant);
  } catch (error) {
    console.error('Error updating tenant status:', error);
    res.status(500).json({ message: 'Error updating tenant status', error: error.message });
  }
};

// Update tenant subscription
exports.updateTenantSubscription = async (req, res) => {
  try {
    const { subscriptionId, plan } = req.body;
    
    // Validate subscription ID if provided
    if (subscriptionId) {
      const isValidId = mongoose.Types.ObjectId.isValid(subscriptionId);
      if (!isValidId) {
        return res.status(400).json({ message: 'Invalid subscription ID' });
      }
      
      const subscription = await Subscription.findById(subscriptionId);
      if (!subscription) {
        return res.status(404).json({ message: 'Subscription not found' });
      }
    }
    
    // Update tenant
    const updateData = {};
    if (subscriptionId) updateData.subscriptionId = subscriptionId;
    if (plan) updateData.plan = plan;
    
    const tenant = await Tenant.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    );
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    res.status(200).json(tenant);
  } catch (error) {
    console.error('Error updating tenant subscription:', error);
    res.status(500).json({ message: 'Error updating tenant subscription', error: error.message });
  }
};

// Get tenant statistics
exports.getTenantStats = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id);
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    const stats = await tenant.getStats();
    
    res.status(200).json(stats);
  } catch (error) {
    console.error('Error fetching tenant statistics:', error);
    res.status(500).json({ message: 'Error fetching tenant statistics', error: error.message });
  }
};
