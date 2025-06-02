const SchoolSubscription = require('../models/schoolSubscription.model');
const SchoolSubscriptionTier = require('../models/schoolSubscriptionTier.model');
const School = require('../models/school.model');
const { errorHandler } = require('../utils/errorHandler');
const schoolEventService = require('../services/schoolEvent.service');

/**
 * Get all subscription tiers
 * @route GET /api/school-subscription-tiers
 * @access Public
 */
exports.getAllTiers = async (req, res) => {
  try {
    const tiers = await SchoolSubscriptionTier.find({ isActive: true })
      .sort({ displayOrder: 1 });
    
    return res.status(200).json(tiers);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get subscription tier by ID
 * @route GET /api/school-subscription-tiers/:id
 * @access Public
 */
exports.getTierById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const tier = await SchoolSubscriptionTier.findById(id);
    if (!tier) {
      return res.status(404).json({ message: 'Subscription tier not found' });
    }
    
    return res.status(200).json(tier);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Create subscription tier
 * @route POST /api/school-subscription-tiers
 * @access Private (Admin)
 */
exports.createTier = async (req, res) => {
  try {
    const {
      name,
      description,
      monthlyPrice,
      annualPrice,
      limits,
      featureAccess,
      displayOrder,
      isRecommended,
      isActive
    } = req.body;
    
    const tier = new SchoolSubscriptionTier({
      name,
      description,
      monthlyPrice,
      annualPrice,
      limits,
      featureAccess,
      displayOrder,
      isRecommended,
      isActive
    });
    
    await tier.save();
    
    return res.status(201).json({
      message: 'Subscription tier created successfully',
      tier
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Update subscription tier
 * @route PUT /api/school-subscription-tiers/:id
 * @access Private (Admin)
 */
exports.updateTier = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const tier = await SchoolSubscriptionTier.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!tier) {
      return res.status(404).json({ message: 'Subscription tier not found' });
    }
    
    return res.status(200).json({
      message: 'Subscription tier updated successfully',
      tier
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Delete subscription tier
 * @route DELETE /api/school-subscription-tiers/:id
 * @access Private (Admin)
 */
exports.deleteTier = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if tier is in use
    const subscriptionCount = await SchoolSubscription.countDocuments({ tier: id });
    if (subscriptionCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete tier that is in use. Deactivate it instead.'
      });
    }
    
    const tier = await SchoolSubscriptionTier.findByIdAndDelete(id);
    if (!tier) {
      return res.status(404).json({ message: 'Subscription tier not found' });
    }
    
    return res.status(200).json({ message: 'Subscription tier deleted successfully' });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get school subscription
 * @route GET /api/schools/:schoolId/subscription
 * @access Private (Admin, School Admin)
 */
exports.getSchoolSubscription = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    if (!school.subscription) {
      return res.status(404).json({ message: 'School has no active subscription' });
    }
    
    const subscription = await SchoolSubscription.findById(school.subscription)
      .populate('tier');
    
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }
    
    return res.status(200).json(subscription);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Create or update school subscription
 * @route POST /api/schools/:schoolId/subscription
 * @access Private (Admin, School Admin)
 */
exports.createOrUpdateSubscription = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const {
      tierId,
      paymentMethod,
      paymentMethodDetails,
      billingCycle,
      billing
    } = req.body;
    
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    const tier = await SchoolSubscriptionTier.findById(tierId);
    if (!tier) {
      return res.status(404).json({ message: 'Subscription tier not found' });
    }
    
    // Calculate price based on billing cycle
    const price = billingCycle === 'annual' ? tier.annualPrice : tier.monthlyPrice;
    
    // Calculate end date
    const startDate = new Date();
    const endDate = new Date();
    if (billingCycle === 'annual') {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }
    
    // Check if school already has a subscription
    if (school.subscription) {
      // Get the existing subscription and tier for event tracking
      const existingSubscription = await SchoolSubscription.findById(school.subscription);
      const oldTier = await SchoolSubscriptionTier.findById(existingSubscription.tier);
      
      // Update existing subscription
      const subscription = await SchoolSubscription.findByIdAndUpdate(
        school.subscription,
        {
          tier: tierId,
          paymentMethod,
          paymentMethodDetails,
          billingCycle,
          price,
          startDate,
          endDate,
          status: 'active',
          billing,
          limits: {
            maxTeachers: tier.limits.maxTeachers,
            maxStudents: tier.limits.maxStudents,
            maxCourses: tier.limits.maxCourses,
            maxStorage: tier.limits.maxStorage
          }
        },
        { new: true }
      );
      
      // Trigger appropriate webhook event based on tier change
      if (existingSubscription.tier.toString() !== tierId) {
        if (oldTier.monthlyPrice < tier.monthlyPrice) {
          // Tier upgrade
          await schoolEventService.subscriptionUpgraded(school, subscription, oldTier, tier);
        } else if (oldTier.monthlyPrice > tier.monthlyPrice) {
          // Tier downgrade
          await schoolEventService.subscriptionDowngraded(school, subscription, oldTier, tier);
        }
      }
      
      // Always trigger the general subscription changed event
      await schoolEventService.schoolSubscriptionChanged(school, existingSubscription, subscription);
      
      return res.status(200).json({
        message: 'School subscription updated successfully',
        subscription
      });
    } else {
      // Create new subscription
      const subscription = new SchoolSubscription({
        school: schoolId,
        tier: tierId,
        paymentMethod,
        paymentMethodDetails,
        billingCycle,
        price,
        startDate,
        endDate,
        status: 'active',
        billing,
        limits: {
          maxTeachers: tier.limits.maxTeachers,
          maxStudents: tier.limits.maxStudents,
          maxCourses: tier.limits.maxCourses,
          maxStorage: tier.limits.maxStorage
        }
      });
      
      await subscription.save();
      
      // Update school with subscription reference
      school.subscription = subscription._id;
      await school.save();
      
      // Trigger subscription created webhook event
      await schoolEventService.subscriptionCreated(school, subscription);
      
      return res.status(201).json({
        message: 'School subscription created successfully',
        subscription
      });
    }
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Cancel school subscription
 * @route PUT /api/schools/:schoolId/subscription/cancel
 * @access Private (Admin, School Admin)
 */
exports.cancelSubscription = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    if (!school.subscription) {
      return res.status(404).json({ message: 'School has no active subscription' });
    }
    
    // Get the existing subscription for event tracking
    const existingSubscription = await SchoolSubscription.findById(school.subscription);
    
    const { reason } = req.body;
    
    const subscription = await SchoolSubscription.findByIdAndUpdate(
      school.subscription,
      {
        status: 'canceled',
        autoRenew: false,
        cancelReason: reason || 'User requested cancellation'
      },
      { new: true }
    );
    
    // Trigger subscription cancelled webhook event
    await schoolEventService.subscriptionCancelled(school, subscription, reason || 'User requested cancellation');
    
    return res.status(200).json({
      message: 'School subscription canceled successfully',
      subscription
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Generate invoice for school subscription
 * @route POST /api/schools/:schoolId/subscription/invoice
 * @access Private (Admin)
 */
exports.generateInvoice = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    if (!school.subscription) {
      return res.status(404).json({ message: 'School has no active subscription' });
    }
    
    const subscription = await SchoolSubscription.findById(school.subscription)
      .populate('tier');
    
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }
    
    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}-${schoolId.toString().slice(-5)}`;
    
    // Set due date (15 days from now)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 15);
    
    // Create invoice
    const invoice = {
      invoiceNumber,
      amount: subscription.price,
      currency: subscription.currency,
      status: 'unpaid',
      issuedDate: new Date(),
      dueDate,
      items: [
        {
          description: `${subscription.tier.name} Subscription (${subscription.billingCycle})`,
          quantity: 1,
          unitPrice: subscription.price,
          amount: subscription.price
        }
      ],
      notes: `Payment due by ${dueDate.toLocaleDateString()}`
    };
    
    // Add invoice to subscription
    subscription.invoices.push(invoice);
    await subscription.save();
    
    return res.status(201).json({
      message: 'Invoice generated successfully',
      invoice
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Update subscription usage
 * @route PUT /api/schools/:schoolId/subscription/usage
 * @access Private (Admin, System)
 */
exports.updateSubscriptionUsage = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { teachers, students, courses, storage } = req.body;
    
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    if (!school.subscription) {
      return res.status(404).json({ message: 'School has no active subscription' });
    }
    
    const updateData = {};
    
    if (teachers !== undefined) {
      updateData['usage.currentTeachers'] = teachers;
    }
    
    if (students !== undefined) {
      updateData['usage.currentStudents'] = students;
    }
    
    if (courses !== undefined) {
      updateData['usage.currentCourses'] = courses;
    }
    
    if (storage !== undefined) {
      updateData['usage.currentStorage'] = storage;
    }
    
    const subscription = await SchoolSubscription.findByIdAndUpdate(
      school.subscription,
      updateData,
      { new: true }
    );
    
    return res.status(200).json({
      message: 'Subscription usage updated successfully',
      usage: subscription.usage
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};
