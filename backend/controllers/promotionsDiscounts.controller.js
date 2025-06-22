const Course = require('../models/course.model');
const User = require('../models/user.model');
const auditLogger = require('../utils/auditLogger');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Promotions and Discounts Controller
 * Handles promotional campaigns and discount management for instructor courses
 */

/**
 * Create promotion
 * @route POST /api/instructor/marketing/promotions
 */
const createPromotion = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      name,
      description,
      type, // 'percentage', 'fixed_amount', 'bogo', 'bundle'
      value,
      courseIds,
      code,
      startDate,
      endDate,
      usageLimit,
      minimumPurchase,
      targetAudience,
      autoApply,
      stackable
    } = req.body;
    const instructorId = req.user.id;

    // Verify course ownership
    if (courseIds && courseIds.length > 0) {
      const courses = await Course.find({ 
        _id: { $in: courseIds },
        instructor: instructorId 
      });
      
      if (courses.length !== courseIds.length) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only create promotions for your own courses'
        });
      }
    }

    // Generate unique promotion code if not provided
    const promotionCode = code || await generatePromotionCode(name);

    // Check if promotion code already exists
    const existingPromotion = await checkPromotionCodeExists(promotionCode, instructorId);
    if (existingPromotion) {
      return res.status(400).json({
        success: false,
        message: 'Promotion code already exists'
      });
    }

    // Create promotion
    const promotion = {
      id: new mongoose.Types.ObjectId(),
      name,
      description,
      type,
      value,
      courseIds: courseIds || [],
      code: promotionCode,
      instructorId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      usageLimit: usageLimit || null,
      usageCount: 0,
      minimumPurchase: minimumPurchase || 0,
      targetAudience: targetAudience || 'all',
      autoApply: autoApply || false,
      stackable: stackable || false,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Save promotion (simulated - in production, save to database)
    await savePromotion(promotion);

    // Log the action
    await auditLogger.log({
      action: 'PROMOTION_CREATED',
      userId: instructorId,
      resourceType: 'promotion',
      resourceId: promotion.id.toString(),
      details: {
        name,
        type,
        value,
        code: promotionCode,
        courseCount: courseIds?.length || 0
      }
    });

    res.status(201).json({
      success: true,
      message: 'Promotion created successfully',
      data: {
        promotion: {
          id: promotion.id,
          name: promotion.name,
          code: promotion.code,
          type: promotion.type,
          value: promotion.value,
          startDate: promotion.startDate,
          endDate: promotion.endDate,
          status: promotion.status
        }
      }
    });

  } catch (error) {
    console.error('Error creating promotion:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create promotion',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get promotions
 * @route GET /api/instructor/marketing/promotions
 */
const getPromotions = async (req, res) => {
  try {
    const { 
      status = 'all', 
      type = 'all', 
      courseId, 
      limit = 20, 
      page = 1,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    const instructorId = req.user.id;

    // Get promotions
    const promotions = await getInstructorPromotions(instructorId, {
      status,
      type,
      courseId,
      limit: parseInt(limit),
      page: parseInt(page),
      sortBy,
      sortOrder
    });

    res.json({
      success: true,
      data: promotions
    });

  } catch (error) {
    console.error('Error getting promotions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get promotions',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get promotion by ID
 * @route GET /api/instructor/marketing/promotions/:promotionId
 */
const getPromotionById = async (req, res) => {
  try {
    const { promotionId } = req.params;
    const instructorId = req.user.id;

    // Get promotion
    const promotion = await getPromotionByIdAndInstructor(promotionId, instructorId);
    
    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promotion not found'
      });
    }

    // Get promotion analytics
    const analytics = await getPromotionAnalytics(promotionId);

    res.json({
      success: true,
      data: {
        promotion,
        analytics
      }
    });

  } catch (error) {
    console.error('Error getting promotion:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get promotion',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Update promotion
 * @route PUT /api/instructor/marketing/promotions/:promotionId
 */
const updatePromotion = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { promotionId } = req.params;
    const updateData = req.body;
    const instructorId = req.user.id;

    // Get existing promotion
    const existingPromotion = await getPromotionByIdAndInstructor(promotionId, instructorId);
    
    if (!existingPromotion) {
      return res.status(404).json({
        success: false,
        message: 'Promotion not found'
      });
    }

    // Check if promotion is active and has been used
    if (existingPromotion.usageCount > 0 && updateData.value !== undefined) {
      return res.status(400).json({
        success: false,
        message: 'Cannot change promotion value after it has been used'
      });
    }

    // Verify course ownership if courseIds are being updated
    if (updateData.courseIds && updateData.courseIds.length > 0) {
      const courses = await Course.find({ 
        _id: { $in: updateData.courseIds },
        instructor: instructorId 
      });
      
      if (courses.length !== updateData.courseIds.length) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only assign promotions to your own courses'
        });
      }
    }

    // Update promotion
    const updatedPromotion = await updatePromotionById(promotionId, {
      ...updateData,
      updatedAt: new Date()
    });

    // Log the action
    await auditLogger.log({
      action: 'PROMOTION_UPDATED',
      userId: instructorId,
      resourceType: 'promotion',
      resourceId: promotionId,
      details: {
        updatedFields: Object.keys(updateData),
        promotionName: existingPromotion.name
      }
    });

    res.json({
      success: true,
      message: 'Promotion updated successfully',
      data: { promotion: updatedPromotion }
    });

  } catch (error) {
    console.error('Error updating promotion:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update promotion',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Delete promotion
 * @route DELETE /api/instructor/marketing/promotions/:promotionId
 */
const deletePromotion = async (req, res) => {
  try {
    const { promotionId } = req.params;
    const instructorId = req.user.id;

    // Get existing promotion
    const existingPromotion = await getPromotionByIdAndInstructor(promotionId, instructorId);
    
    if (!existingPromotion) {
      return res.status(404).json({
        success: false,
        message: 'Promotion not found'
      });
    }

    // Check if promotion has been used
    if (existingPromotion.usageCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete promotion that has been used. Consider deactivating it instead.'
      });
    }

    // Delete promotion
    await deletePromotionById(promotionId);

    // Log the action
    await auditLogger.log({
      action: 'PROMOTION_DELETED',
      userId: instructorId,
      resourceType: 'promotion',
      resourceId: promotionId,
      details: {
        promotionName: existingPromotion.name,
        promotionCode: existingPromotion.code
      }
    });

    res.json({
      success: true,
      message: 'Promotion deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting promotion:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete promotion',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Activate/Deactivate promotion
 * @route PATCH /api/instructor/marketing/promotions/:promotionId/status
 */
const togglePromotionStatus = async (req, res) => {
  try {
    const { promotionId } = req.params;
    const { status } = req.body; // 'active', 'inactive', 'expired'
    const instructorId = req.user.id;

    if (!['active', 'inactive', 'expired'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be active, inactive, or expired'
      });
    }

    // Get existing promotion
    const existingPromotion = await getPromotionByIdAndInstructor(promotionId, instructorId);
    
    if (!existingPromotion) {
      return res.status(404).json({
        success: false,
        message: 'Promotion not found'
      });
    }

    // Update promotion status
    const updatedPromotion = await updatePromotionById(promotionId, {
      status,
      updatedAt: new Date()
    });

    // Log the action
    await auditLogger.log({
      action: 'PROMOTION_STATUS_CHANGED',
      userId: instructorId,
      resourceType: 'promotion',
      resourceId: promotionId,
      details: {
        oldStatus: existingPromotion.status,
        newStatus: status,
        promotionName: existingPromotion.name
      }
    });

    res.json({
      success: true,
      message: `Promotion ${status === 'active' ? 'activated' : 'deactivated'} successfully`,
      data: { promotion: updatedPromotion }
    });

  } catch (error) {
    console.error('Error toggling promotion status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update promotion status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Validate promotion code
 * @route POST /api/instructor/marketing/promotions/validate
 */
const validatePromotionCode = async (req, res) => {
  try {
    const { code, courseId, userId } = req.body;
    const instructorId = req.user.id;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Promotion code is required'
      });
    }

    // Validate promotion code
    const validation = await validatePromotion(code, {
      courseId,
      userId,
      instructorId
    });

    res.json({
      success: true,
      data: validation
    });

  } catch (error) {
    console.error('Error validating promotion code:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to validate promotion code',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get promotion analytics
 * @route GET /api/instructor/marketing/promotions/:promotionId/analytics
 */
const getPromotionAnalyticsById = async (req, res) => {
  try {
    const { promotionId } = req.params;
    const { timeRange = '30d' } = req.query;
    const instructorId = req.user.id;

    // Verify promotion ownership
    const promotion = await getPromotionByIdAndInstructor(promotionId, instructorId);
    
    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promotion not found'
      });
    }

    // Get detailed analytics
    const analytics = await getDetailedPromotionAnalytics(promotionId, timeRange);

    res.json({
      success: true,
      data: {
        promotionId,
        timeRange,
        analytics
      }
    });

  } catch (error) {
    console.error('Error getting promotion analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get promotion analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Create bulk promotions
 * @route POST /api/instructor/marketing/promotions/bulk
 */
const createBulkPromotions = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { promotions } = req.body; // Array of promotion objects
    const instructorId = req.user.id;

    const createdPromotions = [];
    const failedPromotions = [];

    for (const promotionData of promotions) {
      try {
        // Verify course ownership
        if (promotionData.courseIds && promotionData.courseIds.length > 0) {
          const courses = await Course.find({ 
            _id: { $in: promotionData.courseIds },
            instructor: instructorId 
          });
          
          if (courses.length !== promotionData.courseIds.length) {
            failedPromotions.push({
              promotion: promotionData,
              reason: 'Access denied to one or more courses'
            });
            continue;
          }
        }

        // Generate unique promotion code
        const promotionCode = promotionData.code || await generatePromotionCode(promotionData.name);

        // Check if promotion code already exists
        const existingPromotion = await checkPromotionCodeExists(promotionCode, instructorId);
        if (existingPromotion) {
          failedPromotions.push({
            promotion: promotionData,
            reason: 'Promotion code already exists'
          });
          continue;
        }

        // Create promotion
        const promotion = {
          id: new mongoose.Types.ObjectId(),
          ...promotionData,
          code: promotionCode,
          instructorId,
          usageCount: 0,
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        };

        await savePromotion(promotion);
        createdPromotions.push(promotion);

      } catch (error) {
        failedPromotions.push({
          promotion: promotionData,
          reason: error.message
        });
      }
    }

    // Log the action
    await auditLogger.log({
      action: 'BULK_PROMOTIONS_CREATED',
      userId: instructorId,
      resourceType: 'promotion',
      details: {
        totalPromotions: promotions.length,
        successCount: createdPromotions.length,
        failedCount: failedPromotions.length
      }
    });

    res.status(201).json({
      success: true,
      message: 'Bulk promotions processed',
      data: {
        createdPromotions: createdPromotions.map(p => ({
          id: p.id,
          name: p.name,
          code: p.code,
          type: p.type,
          value: p.value
        })),
        failedPromotions,
        summary: {
          total: promotions.length,
          created: createdPromotions.length,
          failed: failedPromotions.length
        }
      }
    });

  } catch (error) {
    console.error('Error creating bulk promotions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create bulk promotions',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get promotion templates
 * @route GET /api/instructor/marketing/promotions/templates
 */
const getPromotionTemplates = async (req, res) => {
  try {
    const templates = getPromotionTemplateList();

    res.json({
      success: true,
      data: { templates }
    });

  } catch (error) {
    console.error('Error getting promotion templates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get promotion templates',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Apply promotion template
 * @route POST /api/instructor/marketing/promotions/templates/:templateId/apply
 */
const applyPromotionTemplate = async (req, res) => {
  try {
    const { templateId } = req.params;
    const { courseIds, customizations } = req.body;
    const instructorId = req.user.id;

    // Get template
    const template = getPromotionTemplateById(templateId);
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Promotion template not found'
      });
    }

    // Verify course ownership
    if (courseIds && courseIds.length > 0) {
      const courses = await Course.find({ 
        _id: { $in: courseIds },
        instructor: instructorId 
      });
      
      if (courses.length !== courseIds.length) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only create promotions for your own courses'
        });
      }
    }

    // Apply template with customizations
    const promotionData = {
      ...template,
      ...customizations,
      courseIds: courseIds || [],
      instructorId
    };

    // Generate unique promotion code
    const promotionCode = await generatePromotionCode(promotionData.name);
    promotionData.code = promotionCode;

    // Create promotion
    const promotion = {
      id: new mongoose.Types.ObjectId(),
      ...promotionData,
      usageCount: 0,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await savePromotion(promotion);

    // Log the action
    await auditLogger.log({
      action: 'PROMOTION_TEMPLATE_APPLIED',
      userId: instructorId,
      resourceType: 'promotion',
      resourceId: promotion.id.toString(),
      details: {
        templateId,
        templateName: template.name,
        promotionCode
      }
    });

    res.status(201).json({
      success: true,
      message: 'Promotion created from template successfully',
      data: {
        promotion: {
          id: promotion.id,
          name: promotion.name,
          code: promotion.code,
          type: promotion.type,
          value: promotion.value
        }
      }
    });

  } catch (error) {
    console.error('Error applying promotion template:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to apply promotion template',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Helper Functions

/**
 * Generate unique promotion code
 */
async function generatePromotionCode(name) {
  const baseCode = name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .substring(0, 6);
  
  const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${baseCode}${randomSuffix}`;
}

/**
 * Check if promotion code exists
 */
async function checkPromotionCodeExists(code, instructorId) {
  // Simulate checking if promotion code exists
  // In production, this would query the database
  return Math.random() < 0.1; // 10% chance of existing code
}

/**
 * Save promotion to database
 */
async function savePromotion(promotion) {
  // Simulate saving promotion to database
  // In production, this would save to actual database
  console.log('Saving promotion:', promotion.name);
  return promotion;
}

/**
 * Get instructor's promotions
 */
async function getInstructorPromotions(instructorId, options) {
  const { status, type, courseId, limit, page, sortBy, sortOrder } = options;
  
  // Simulate getting promotions from database
  const promotions = [];
  const totalPromotions = Math.floor(Math.random() * 50) + 10;
  
  for (let i = 0; i < Math.min(limit, totalPromotions); i++) {
    const promotion = {
      id: `promo_${Date.now()}_${i}`,
      name: `Promotion ${i + 1}`,
      description: `Description for promotion ${i + 1}`,
      type: ['percentage', 'fixed_amount', 'bogo'][Math.floor(Math.random() * 3)],
      value: Math.floor(Math.random() * 50) + 10,
      code: `PROMO${i + 1}${Math.random().toString(36).substring(2, 4).toUpperCase()}`,
      courseIds: [`course_${Math.floor(Math.random() * 5) + 1}`],
      startDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + Math.random() * 60 * 24 * 60 * 60 * 1000),
      usageLimit: Math.floor(Math.random() * 100) + 10,
      usageCount: Math.floor(Math.random() * 20),
      status: ['active', 'inactive', 'expired'][Math.floor(Math.random() * 3)],
      createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000)
    };
    
    // Apply filters
    if (status !== 'all' && promotion.status !== status) continue;
    if (type !== 'all' && promotion.type !== type) continue;
    if (courseId && !promotion.courseIds.includes(courseId)) continue;
    
    promotions.push(promotion);
  }
  
  return {
    promotions,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalPromotions / limit),
      totalPromotions,
      hasNext: page * limit < totalPromotions,
      hasPrev: page > 1
    }
  };
}

/**
 * Get promotion by ID and instructor
 */
async function getPromotionByIdAndInstructor(promotionId, instructorId) {
  // Simulate getting promotion from database
  if (Math.random() < 0.1) return null; // 10% chance of not found
  
  return {
    id: promotionId,
    name: 'Sample Promotion',
    description: 'Sample promotion description',
    type: 'percentage',
    value: 25,
    code: 'SAMPLE25',
    courseIds: ['course_1', 'course_2'],
    instructorId,
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    usageLimit: 100,
    usageCount: 15,
    minimumPurchase: 50,
    targetAudience: 'all',
    autoApply: false,
    stackable: false,
    status: 'active',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
  };
}

/**
 * Update promotion by ID
 */
async function updatePromotionById(promotionId, updateData) {
  // Simulate updating promotion in database
  const existingPromotion = await getPromotionByIdAndInstructor(promotionId, updateData.instructorId);
  return { ...existingPromotion, ...updateData };
}

/**
 * Delete promotion by ID
 */
async function deletePromotionById(promotionId) {
  // Simulate deleting promotion from database
  console.log('Deleting promotion:', promotionId);
  return true;
}

/**
 * Get promotion analytics
 */
async function getPromotionAnalytics(promotionId) {
  // Simulate getting promotion analytics
  return {
    usageStats: {
      totalUses: Math.floor(Math.random() * 100) + 10,
      uniqueUsers: Math.floor(Math.random() * 80) + 8,
      totalRevenue: Math.floor(Math.random() * 10000) + 1000,
      averageOrderValue: Math.floor(Math.random() * 200) + 50
    },
    timelineData: [
      { date: '2024-01-01', uses: 5, revenue: 250 },
      { date: '2024-01-02', uses: 8, revenue: 400 },
      { date: '2024-01-03', uses: 12, revenue: 600 }
    ],
    topCourses: [
      { courseId: 'course_1', courseName: 'Course 1', uses: 15, revenue: 750 },
      { courseId: 'course_2', courseName: 'Course 2', uses: 10, revenue: 500 }
    ]
  };
}

/**
 * Get detailed promotion analytics
 */
async function getDetailedPromotionAnalytics(promotionId, timeRange) {
  // Simulate getting detailed analytics
  return {
    overview: {
      totalUses: Math.floor(Math.random() * 200) + 20,
      uniqueUsers: Math.floor(Math.random() * 150) + 15,
      totalRevenue: Math.floor(Math.random() * 20000) + 2000,
      totalDiscount: Math.floor(Math.random() * 5000) + 500,
      conversionRate: (Math.random() * 10 + 5).toFixed(2) + '%',
      averageOrderValue: Math.floor(Math.random() * 300) + 100
    },
    usage: {
      daily: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        uses: Math.floor(Math.random() * 10),
        revenue: Math.floor(Math.random() * 1000)
      })),
      hourly: Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        uses: Math.floor(Math.random() * 5),
        revenue: Math.floor(Math.random() * 200)
      }))
    },
    demographics: {
      countries: [
        { country: 'United States', uses: 45, percentage: 45 },
        { country: 'United Kingdom', uses: 20, percentage: 20 },
        { country: 'Canada', uses: 15, percentage: 15 },
        { country: 'Australia', uses: 10, percentage: 10 },
        { country: 'Others', uses: 10, percentage: 10 }
      ],
      devices: [
        { device: 'Desktop', uses: 60, percentage: 60 },
        { device: 'Mobile', uses: 30, percentage: 30 },
        { device: 'Tablet', uses: 10, percentage: 10 }
      ]
    },
    courses: [
      {
        courseId: 'course_1',
        courseName: 'JavaScript Fundamentals',
        uses: 25,
        revenue: 1250,
        conversionRate: '8.5%'
      },
      {
        courseId: 'course_2',
        courseName: 'React Masterclass',
        uses: 20,
        revenue: 1000,
        conversionRate: '7.2%'
      }
    ]
  };
}

/**
 * Validate promotion code
 */
async function validatePromotion(code, options) {
  const { courseId, userId, instructorId } = options;
  
  // Simulate promotion validation
  const random = Math.random();
  
  if (random < 0.1) {
    return {
      valid: false,
      reason: 'Promotion code not found',
      code: 'PROMOTION_NOT_FOUND'
    };
  }
  
  if (random < 0.2) {
    return {
      valid: false,
      reason: 'Promotion has expired',
      code: 'PROMOTION_EXPIRED'
    };
  }
  
  if (random < 0.3) {
    return {
      valid: false,
      reason: 'Promotion usage limit reached',
      code: 'USAGE_LIMIT_REACHED'
    };
  }
  
  return {
    valid: true,
    promotion: {
      id: 'promo_123',
      name: 'Sample Promotion',
      type: 'percentage',
      value: 25,
      code,
      minimumPurchase: 50
    },
    discount: {
      type: 'percentage',
      value: 25,
      amount: 12.50 // Calculated discount amount
    }
  };
}

/**
 * Get promotion template list
 */
function getPromotionTemplateList() {
  return [
    {
      id: 'template_1',
      name: 'New Student Welcome',
      description: 'Welcome discount for new students',
      type: 'percentage',
      value: 20,
      duration: 7, // days
      targetAudience: 'new_students',
      autoApply: true
    },
    {
      id: 'template_2',
      name: 'Flash Sale',
      description: '24-hour flash sale promotion',
      type: 'percentage',
      value: 30,
      duration: 1, // days
      targetAudience: 'all',
      autoApply: false
    },
    {
      id: 'template_3',
      name: 'Bundle Deal',
      description: 'Buy 2 courses, get 1 free',
      type: 'bogo',
      value: 1, // free courses
      duration: 14, // days
      targetAudience: 'all',
      autoApply: false
    },
    {
      id: 'template_4',
      name: 'Early Bird',
      description: 'Early bird discount for course pre-orders',
      type: 'fixed_amount',
      value: 50,
      duration: 30, // days
      targetAudience: 'all',
      autoApply: false
    },
    {
      id: 'template_5',
      name: 'Loyalty Reward',
      description: 'Reward for returning students',
      type: 'percentage',
      value: 15,
      duration: 30, // days
      targetAudience: 'returning_students',
      autoApply: true
    }
  ];
}

/**
 * Get promotion template by ID
 */
function getPromotionTemplateById(templateId) {
  const templates = getPromotionTemplateList();
  return templates.find(template => template.id === templateId);
}

module.exports = {
  createPromotion,
  getPromotions,
  getPromotionById,
  updatePromotion,
  deletePromotion,
  togglePromotionStatus,
  validatePromotionCode,
  getPromotionAnalyticsById,
  createBulkPromotions,
  getPromotionTemplates,
  applyPromotionTemplate
};