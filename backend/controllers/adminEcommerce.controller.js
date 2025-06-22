const Order = require('../models/order.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const Payment = require('../models/payment.model');
const AuditLog = require('../models/auditLog.model');
const logger = require('../utils/logger');
const { validationResult } = require('express-validator');

/**
 * Admin E-commerce Controller
 * Handles admin-level e-commerce operations
 */
class AdminEcommerceController {

  /**
   * Get inventory management data
   * @route GET /api/admin/ecommerce/inventory
   */
  async getInventoryManagement(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        category = '',
        status = '',
        lowStock = false,
        sortBy = 'createdAt',
        sortOrder = 'desc',
        search = ''
      } = req.query;

      const query = {};
      if (category) query.category = category;
      if (status) query.status = status;
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      // For courses with inventory tracking
      if (lowStock) {
        query.$expr = {
          $lt: ['$inventory.currentStock', '$inventory.lowStockThreshold']
        };
      }

      const courses = await Course.find(query)
        .populate('instructorId', 'firstName lastName email')
        .populate('schoolId', 'name')
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .lean();

      const total = await Course.countDocuments(query);

      // Inventory statistics
      const inventoryStats = await Course.aggregate([
        {
          $group: {
            _id: null,
            totalProducts: { $sum: 1 },
            totalStock: { $sum: '$inventory.currentStock' },
            lowStockItems: {
              $sum: {
                $cond: [
                  { $lt: ['$inventory.currentStock', '$inventory.lowStockThreshold'] },
                  1,
                  0
                ]
              }
            },
            outOfStockItems: {
              $sum: {
                $cond: [
                  { $eq: ['$inventory.currentStock', 0] },
                  1,
                  0
                ]
              }
            },
            totalValue: {
              $sum: {
                $multiply: ['$price', '$inventory.currentStock']
              }
            }
          }
        }
      ]);

      // Category breakdown
      const categoryStats = await Course.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            totalStock: { $sum: '$inventory.currentStock' },
            totalValue: {
              $sum: {
                $multiply: ['$price', '$inventory.currentStock']
              }
            }
          }
        },
        { $sort: { count: -1 } }
      ]);

      // Recent stock movements
      const recentMovements = await Course.aggregate([
        { $unwind: '$inventory.movements' },
        { $sort: { 'inventory.movements.date': -1 } },
        { $limit: 50 },
        {
          $lookup: {
            from: 'users',
            localField: 'inventory.movements.userId',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: '$user' },
        {
          $project: {
            courseTitle: '$title',
            movement: '$inventory.movements',
            user: {
              firstName: '$user.firstName',
              lastName: '$user.lastName',
              email: '$user.email'
            }
          }
        }
      ]);

      logger.info('Admin retrieved inventory management data', {
        adminId: req.user.id,
        productCount: courses.length,
        filters: { category, status, lowStock, search }
      });

      res.status(200).json({
        products: courses,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        },
        stats: inventoryStats[0] || {},
        categoryBreakdown: categoryStats,
        recentMovements
      });
    } catch (error) {
      logger.error('Error retrieving inventory management data:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve inventory management data',
        error: error.message 
      });
    }
  }

  /**
   * Update inventory
   * @route PUT /api/admin/ecommerce/inventory/:productId
   */
  async updateInventory(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { productId } = req.params;
      const {
        currentStock,
        lowStockThreshold,
        maxStock,
        reason,
        notes
      } = req.body;

      const course = await Course.findById(productId);
      if (!course) {
        return res.status(404).json({ message: 'Product not found' });
      }

      const previousStock = course.inventory?.currentStock || 0;
      const stockChange = currentStock - previousStock;

      // Update inventory
      course.inventory = {
        ...course.inventory,
        currentStock,
        lowStockThreshold: lowStockThreshold || course.inventory?.lowStockThreshold || 10,
        maxStock: maxStock || course.inventory?.maxStock || 1000,
        lastUpdated: new Date(),
        movements: [
          ...(course.inventory?.movements || []),
          {
            type: stockChange > 0 ? 'increase' : 'decrease',
            quantity: Math.abs(stockChange),
            previousStock,
            newStock: currentStock,
            reason,
            notes,
            userId: req.user.id,
            date: new Date()
          }
        ].slice(-100) // Keep last 100 movements
      };

      await course.save();

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'UPDATE_INVENTORY',
        resourceType: 'Course',
        resourceId: productId,
        details: {
          productTitle: course.title,
          previousStock,
          newStock: currentStock,
          stockChange,
          reason,
          notes
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin updated inventory', {
        adminId: req.user.id,
        productId,
        previousStock,
        newStock: currentStock,
        stockChange
      });

      res.status(200).json({
        message: 'Inventory updated successfully',
        inventory: course.inventory
      });
    } catch (error) {
      logger.error('Error updating inventory:', error);
      res.status(500).json({ 
        message: 'Failed to update inventory',
        error: error.message 
      });
    }
  }

  /**
   * Get order fulfillment data
   * @route GET /api/admin/ecommerce/fulfillment
   */
  async getOrderFulfillment(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        status = '',
        priority = '',
        fulfillmentStatus = '',
        sortBy = 'createdAt',
        sortOrder = 'desc',
        search = ''
      } = req.query;

      const query = {};
      if (status) query.status = status;
      if (fulfillmentStatus) query.fulfillmentStatus = fulfillmentStatus;
      if (priority) query.priority = priority;
      if (search) {
        query.$or = [
          { orderNumber: { $regex: search, $options: 'i' } },
          { 'customerInfo.email': { $regex: search, $options: 'i' } },
          { 'customerInfo.firstName': { $regex: search, $options: 'i' } },
          { 'customerInfo.lastName': { $regex: search, $options: 'i' } }
        ];
      }

      const orders = await Order.find(query)
        .populate('userId', 'firstName lastName email')
        .populate('items.courseId', 'title price')
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .lean();

      const total = await Order.countDocuments(query);

      // Fulfillment statistics
      const fulfillmentStats = await Order.aggregate([
        {
          $group: {
            _id: '$fulfillmentStatus',
            count: { $sum: 1 },
            totalValue: { $sum: '$totalAmount' },
            avgProcessingTime: {
              $avg: {
                $cond: [
                  { $and: ['$fulfillmentDate', '$createdAt'] },
                  {
                    $divide: [
                      { $subtract: ['$fulfillmentDate', '$createdAt'] },
                      1000 * 60 * 60 // Convert to hours
                    ]
                  },
                  null
                ]
              }
            }
          }
        }
      ]);

      // Priority breakdown
      const priorityStats = await Order.aggregate([
        {
          $group: {
            _id: '$priority',
            count: { $sum: 1 },
            avgValue: { $avg: '$totalAmount' }
          }
        }
      ]);

      // Daily fulfillment trends
      const fulfillmentTrends = await Order.aggregate([
        {
          $match: {
            fulfillmentDate: {
              $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
            }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$fulfillmentDate'
              }
            },
            ordersFulfilled: { $sum: 1 },
            totalValue: { $sum: '$totalAmount' }
          }
        },
        { $sort: { '_id': 1 } }
      ]);

      logger.info('Admin retrieved order fulfillment data', {
        adminId: req.user.id,
        orderCount: orders.length,
        filters: { status, priority, fulfillmentStatus, search }
      });

      res.status(200).json({
        orders,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        },
        stats: {
          byStatus: fulfillmentStats,
          byPriority: priorityStats,
          trends: fulfillmentTrends
        }
      });
    } catch (error) {
      logger.error('Error retrieving order fulfillment data:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve order fulfillment data',
        error: error.message 
      });
    }
  }

  /**
   * Update order fulfillment status
   * @route PUT /api/admin/ecommerce/fulfillment/:orderId
   */
  async updateOrderFulfillment(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { orderId } = req.params;
      const {
        fulfillmentStatus,
        trackingNumber,
        carrier,
        notes,
        estimatedDelivery
      } = req.body;

      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      const previousStatus = order.fulfillmentStatus;
      
      // Update fulfillment information
      order.fulfillmentStatus = fulfillmentStatus;
      if (trackingNumber) order.trackingNumber = trackingNumber;
      if (carrier) order.carrier = carrier;
      if (estimatedDelivery) order.estimatedDelivery = new Date(estimatedDelivery);
      
      // Add fulfillment history
      order.fulfillmentHistory = [
        ...(order.fulfillmentHistory || []),
        {
          status: fulfillmentStatus,
          previousStatus,
          notes,
          updatedBy: req.user.id,
          updatedAt: new Date()
        }
      ];

      if (fulfillmentStatus === 'fulfilled') {
        order.fulfillmentDate = new Date();
      }

      await order.save();

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'UPDATE_ORDER_FULFILLMENT',
        resourceType: 'Order',
        resourceId: orderId,
        details: {
          orderNumber: order.orderNumber,
          previousStatus,
          newStatus: fulfillmentStatus,
          trackingNumber,
          carrier,
          notes
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin updated order fulfillment', {
        adminId: req.user.id,
        orderId,
        previousStatus,
        newStatus: fulfillmentStatus
      });

      res.status(200).json({
        message: 'Order fulfillment updated successfully',
        order
      });
    } catch (error) {
      logger.error('Error updating order fulfillment:', error);
      res.status(500).json({ 
        message: 'Failed to update order fulfillment',
        error: error.message 
      });
    }
  }

  /**
   * Get refund management data
   * @route GET /api/admin/ecommerce/refunds
   */
  async getRefundManagement(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        status = '',
        reason = '',
        sortBy = 'createdAt',
        sortOrder = 'desc',
        search = ''
      } = req.query;

      const query = { refundRequested: true };
      if (status) query.refundStatus = status;
      if (reason) query.refundReason = reason;
      if (search) {
        query.$or = [
          { orderNumber: { $regex: search, $options: 'i' } },
          { 'customerInfo.email': { $regex: search, $options: 'i' } },
          { 'customerInfo.firstName': { $regex: search, $options: 'i' } },
          { 'customerInfo.lastName': { $regex: search, $options: 'i' } }
        ];
      }

      const refunds = await Order.find(query)
        .populate('userId', 'firstName lastName email')
        .populate('items.courseId', 'title price')
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .lean();

      const total = await Order.countDocuments(query);

      // Refund statistics
      const refundStats = await Order.aggregate([
        { $match: { refundRequested: true } },
        {
          $group: {
            _id: '$refundStatus',
            count: { $sum: 1 },
            totalAmount: { $sum: '$refundAmount' },
            avgProcessingTime: {
              $avg: {
                $cond: [
                  { $and: ['$refundProcessedDate', '$refundRequestedDate'] },
                  {
                    $divide: [
                      { $subtract: ['$refundProcessedDate', '$refundRequestedDate'] },
                      1000 * 60 * 60 * 24 // Convert to days
                    ]
                  },
                  null
                ]
              }
            }
          }
        }
      ]);

      // Refund reasons breakdown
      const reasonStats = await Order.aggregate([
        { $match: { refundRequested: true } },
        {
          $group: {
            _id: '$refundReason',
            count: { $sum: 1 },
            totalAmount: { $sum: '$refundAmount' }
          }
        },
        { $sort: { count: -1 } }
      ]);

      // Monthly refund trends
      const refundTrends = await Order.aggregate([
        {
          $match: {
            refundRequested: true,
            refundRequestedDate: {
              $gte: new Date(Date.now() - 12 * 30 * 24 * 60 * 60 * 1000) // Last 12 months
            }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m',
                date: '$refundRequestedDate'
              }
            },
            refundCount: { $sum: 1 },
            totalRefunded: { $sum: '$refundAmount' }
          }
        },
        { $sort: { '_id': 1 } }
      ]);

      logger.info('Admin retrieved refund management data', {
        adminId: req.user.id,
        refundCount: refunds.length,
        filters: { status, reason, search }
      });

      res.status(200).json({
        refunds,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        },
        stats: {
          byStatus: refundStats,
          byReason: reasonStats,
          trends: refundTrends
        }
      });
    } catch (error) {
      logger.error('Error retrieving refund management data:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve refund management data',
        error: error.message 
      });
    }
  }

  /**
   * Process refund
   * @route POST /api/admin/ecommerce/refunds/:orderId/process
   */
  async processRefund(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { orderId } = req.params;
      const {
        refundAmount,
        refundReason,
        adminNotes,
        refundMethod = 'original_payment'
      } = req.body;

      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      if (!order.refundRequested) {
        return res.status(400).json({ message: 'No refund requested for this order' });
      }

      if (order.refundStatus === 'processed') {
        return res.status(400).json({ message: 'Refund already processed' });
      }

      // Update refund information
      order.refundStatus = 'processed';
      order.refundAmount = refundAmount;
      order.refundReason = refundReason;
      order.refundMethod = refundMethod;
      order.refundProcessedDate = new Date();
      order.refundProcessedBy = req.user.id;
      order.adminNotes = adminNotes;

      // Add refund history
      order.refundHistory = [
        ...(order.refundHistory || []),
        {
          action: 'processed',
          amount: refundAmount,
          reason: refundReason,
          method: refundMethod,
          processedBy: req.user.id,
          processedAt: new Date(),
          notes: adminNotes
        }
      ];

      await order.save();

      // In a real implementation, you would:
      // 1. Process the actual refund through payment gateway
      // 2. Update payment records
      // 3. Send notification to customer

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'PROCESS_REFUND',
        resourceType: 'Order',
        resourceId: orderId,
        details: {
          orderNumber: order.orderNumber,
          refundAmount,
          refundReason,
          refundMethod,
          adminNotes
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin processed refund', {
        adminId: req.user.id,
        orderId,
        refundAmount,
        refundReason
      });

      res.status(200).json({
        message: 'Refund processed successfully',
        order
      });
    } catch (error) {
      logger.error('Error processing refund:', error);
      res.status(500).json({ 
        message: 'Failed to process refund',
        error: error.message 
      });
    }
  }

  /**
   * Get tax settings
   * @route GET /api/admin/ecommerce/tax-settings
   */
  async getTaxSettings(req, res) {
    try {
      // In a real implementation, you would have a TaxSettings model
      // For now, we'll simulate tax settings data
      const taxSettings = {
        globalSettings: {
          taxEnabled: true,
          defaultTaxRate: 0.08,
          taxInclusivePricing: false,
          taxDisplayMode: 'exclusive', // 'inclusive' or 'exclusive'
          roundingMode: 'round', // 'round', 'floor', 'ceil'
          compoundTaxes: false
        },
        regionalSettings: [
          {
            region: 'US',
            country: 'United States',
            states: [
              { code: 'CA', name: 'California', rate: 0.0725, enabled: true },
              { code: 'NY', name: 'New York', rate: 0.08, enabled: true },
              { code: 'TX', name: 'Texas', rate: 0.0625, enabled: true },
              { code: 'FL', name: 'Florida', rate: 0.06, enabled: true }
            ]
          },
          {
            region: 'EU',
            country: 'European Union',
            vatRates: [
              { country: 'DE', name: 'Germany', rate: 0.19, enabled: true },
              { country: 'FR', name: 'France', rate: 0.20, enabled: true },
              { country: 'UK', name: 'United Kingdom', rate: 0.20, enabled: true }
            ]
          }
        ],
        productCategories: [
          {
            category: 'digital_courses',
            name: 'Digital Courses',
            taxable: true,
            exemptions: ['educational_institution'],
            specialRules: {
              threshold: 1000,
              reducedRate: 0.05
            }
          },
          {
            category: 'physical_materials',
            name: 'Physical Materials',
            taxable: true,
            exemptions: [],
            specialRules: {}
          }
        ],
        exemptions: [
          {
            type: 'customer_type',
            name: 'Educational Institution',
            code: 'educational_institution',
            description: 'Tax exemption for educational institutions',
            requiresCertificate: true,
            enabled: true
          },
          {
            type: 'customer_type',
            name: 'Non-Profit Organization',
            code: 'non_profit',
            description: 'Tax exemption for non-profit organizations',
            requiresCertificate: true,
            enabled: true
          }
        ],
        compliance: {
          reportingEnabled: true,
          reportingFrequency: 'monthly',
          autoRemittance: false,
          nexusStates: ['CA', 'NY', 'TX'],
          lastReportDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          nextReportDue: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
        }
      };

      logger.info('Admin retrieved tax settings', {
        adminId: req.user.id
      });

      res.status(200).json({
        taxSettings,
        lastUpdated: new Date()
      });
    } catch (error) {
      logger.error('Error retrieving tax settings:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve tax settings',
        error: error.message 
      });
    }
  }

  /**
   * Update tax settings
   * @route PUT /api/admin/ecommerce/tax-settings
   */
  async updateTaxSettings(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        globalSettings,
        regionalSettings,
        productCategories,
        exemptions,
        compliance
      } = req.body;

      // In a real implementation, you would update the TaxSettings model
      // For now, we'll simulate the update
      const updatedSettings = {
        globalSettings,
        regionalSettings,
        productCategories,
        exemptions,
        compliance,
        lastUpdated: new Date(),
        updatedBy: req.user.id
      };

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'UPDATE_TAX_SETTINGS',
        resourceType: 'TaxSettings',
        details: {
          globalSettings,
          regionalSettingsCount: regionalSettings?.length || 0,
          productCategoriesCount: productCategories?.length || 0,
          exemptionsCount: exemptions?.length || 0
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin updated tax settings', {
        adminId: req.user.id,
        settingsUpdated: Object.keys(req.body)
      });

      res.status(200).json({
        message: 'Tax settings updated successfully',
        taxSettings: updatedSettings
      });
    } catch (error) {
      logger.error('Error updating tax settings:', error);
      res.status(500).json({ 
        message: 'Failed to update tax settings',
        error: error.message 
      });
    }
  }

  /**
   * Calculate tax for order
   * @route POST /api/admin/ecommerce/tax-settings/calculate
   */
  async calculateTax(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        items,
        customerLocation,
        customerType,
        exemptionCertificate
      } = req.body;

      // Simulate tax calculation logic
      let totalTax = 0;
      const itemTaxes = [];

      for (const item of items) {
        let itemTax = 0;
        let taxRate = 0;
        let exemptionApplied = false;

        // Check for exemptions
        if (customerType === 'educational_institution' && exemptionCertificate) {
          exemptionApplied = true;
        } else {
          // Determine tax rate based on location
          if (customerLocation.country === 'US') {
            switch (customerLocation.state) {
              case 'CA':
                taxRate = 0.0725;
                break;
              case 'NY':
                taxRate = 0.08;
                break;
              case 'TX':
                taxRate = 0.0625;
                break;
              default:
                taxRate = 0.06; // Default US rate
            }
          } else if (customerLocation.country === 'DE') {
            taxRate = 0.19; // German VAT
          } else {
            taxRate = 0.08; // Default rate
          }

          itemTax = item.price * item.quantity * taxRate;
        }

        itemTaxes.push({
          itemId: item.id,
          price: item.price,
          quantity: item.quantity,
          taxRate,
          taxAmount: itemTax,
          exemptionApplied
        });

        totalTax += itemTax;
      }

      const taxCalculation = {
        subtotal: items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        totalTax: Math.round(totalTax * 100) / 100,
        itemTaxes,
        taxBreakdown: {
          customerLocation,
          customerType,
          exemptionApplied: itemTaxes.some(item => item.exemptionApplied)
        },
        calculatedAt: new Date()
      };

      logger.info('Admin calculated tax', {
        adminId: req.user.id,
        itemCount: items.length,
        totalTax,
        customerLocation
      });

      res.status(200).json({
        message: 'Tax calculated successfully',
        taxCalculation
      });
    } catch (error) {
      logger.error('Error calculating tax:', error);
      res.status(500).json({ 
        message: 'Failed to calculate tax',
        error: error.message 
      });
    }
  }
}

module.exports = new AdminEcommerceController();