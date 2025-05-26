const Order = require('../models/order.model');
const { PaymentTransaction } = require('../models/payment.model');
const mongoose = require('mongoose');

/**
 * Controller for order management
 */
const orderController = {
  /**
   * Get all orders with filtering options
   */
  async getOrders(req, res) {
    try {
      const userId = req.user.id;
      const { 
        status, 
        paymentStatus,
        fulfillmentStatus,
        startDate,
        endDate,
        search,
        limit = 10, 
        page = 1, 
        sortBy = 'createdAt', 
        sortOrder = 'desc' 
      } = req.query;
      
      // Build query
      const query = { user: userId };
      
      // Apply status filter
      if (status) {
        query.status = status;
      }
      
      // Apply payment status filter
      if (paymentStatus) {
        query.paymentStatus = paymentStatus;
      }
      
      // Apply fulfillment status filter
      if (fulfillmentStatus) {
        query.fulfillmentStatus = fulfillmentStatus;
      }
      
      // Apply date range filter
      if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) {
          query.createdAt.$gte = new Date(startDate);
        }
        if (endDate) {
          query.createdAt.$lte = new Date(endDate);
        }
      }
      
      // Apply search filter
      if (search) {
        query.$or = [
          { orderNumber: { $regex: search, $options: 'i' } },
          { 'items.name': { $regex: search, $options: 'i' } },
          { 'billingAddress.name': { $regex: search, $options: 'i' } },
          { 'billingAddress.email': { $regex: search, $options: 'i' } }
        ];
      }
      
      // Determine sort options
      const sort = {};
      if (sortBy === 'total') {
        sort.total = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'orderNumber') {
        sort.orderNumber = sortOrder === 'asc' ? 1 : -1;
      } else {
        sort[sortBy || 'createdAt'] = sortOrder === 'asc' ? 1 : -1;
      }
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await Order.countDocuments(query);
      
      // Get orders
      const orders = await Order.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('user', 'name email')
        .populate('payment.paymentMethodId', 'type card.brand card.last4 paypal.email')
        .populate('payment.transactionId', 'status gatewayTransactionId');
      
      res.status(200).json({
        orders,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching orders:', error);
      res.status(500).json({ message: 'Error fetching orders', error: error.message });
    }
  },

  /**
   * Get order by ID
   */
  async getOrder(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
      }
      
      const order = await Order.findById(id)
        .populate('user', 'name email')
        .populate('payment.paymentMethodId', 'type card.brand card.last4 paypal.email')
        .populate('payment.transactionId', 'status gatewayTransactionId')
        .populate('refunds.refundedBy', 'name email')
        .populate('fulfillments.fulfilledBy', 'name email');
      
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }
      
      // Check if user owns the order
      if (order.user._id.toString() !== userId) {
        return res.status(401).json({ message: 'Not authorized to view this order' });
      }
      
      res.status(200).json(order);
    } catch (error) {
      console.error('Error fetching order:', error);
      res.status(500).json({ message: 'Error fetching order', error: error.message });
    }
  },

  /**
   * Create a new order
   */
  async createOrder(req, res) {
    try {
      const userId = req.user.id;
      const orderData = req.body;
      
      // Validate required fields
      if (!orderData.items || !orderData.items.length) {
        return res.status(400).json({ message: 'Order items are required' });
      }
      
      // Calculate totals for each item
      orderData.items.forEach(item => {
        item.subtotal = item.price * item.quantity;
        item.total = item.subtotal - (item.discount || 0) + (item.tax || 0);
      });
      
      // Calculate order subtotal
      const subtotal = orderData.items.reduce((sum, item) => sum + item.subtotal, 0);
      
      // Calculate order total
      const total = subtotal - (orderData.discount || 0) + (orderData.tax || 0) + (orderData.shipping || 0);
      
      // Create new order
      const order = new Order({
        user: userId,
        items: orderData.items,
        subtotal,
        discount: orderData.discount || 0,
        discountDetails: orderData.discountDetails,
        tax: orderData.tax || 0,
        taxDetails: orderData.taxDetails,
        shipping: orderData.shipping || 0,
        total,
        currency: orderData.currency || 'USD',
        payment: orderData.payment,
        billingAddress: orderData.billingAddress,
        customerNotes: orderData.customerNotes,
        metadata: orderData.metadata,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      });
      
      await order.save();
      
      res.status(201).json(order);
    } catch (error) {
      console.error('Error creating order:', error);
      res.status(500).json({ message: 'Error creating order', error: error.message });
    }
  },

  /**
   * Update order status
   */
  async updateOrderStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
      }
      
      if (!status || !['pending', 'processing', 'completed', 'failed', 'refunded', 'partially_refunded', 'cancelled'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      
      const order = await Order.findById(id);
      
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }
      
      // Check if user owns the order
      if (order.user.toString() !== userId) {
        return res.status(401).json({ message: 'Not authorized to update this order' });
      }
      
      // Update status
      order.status = status;
      order.updatedAt = Date.now();
      
      await order.save();
      
      res.status(200).json({
        message: 'Order status updated successfully',
        order
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      res.status(500).json({ message: 'Error updating order status', error: error.message });
    }
  },

  /**
   * Update payment status
   */
  async updatePaymentStatus(req, res) {
    try {
      const { id } = req.params;
      const { paymentStatus, transactionId, gatewayTransactionId } = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
      }
      
      if (!paymentStatus || !['pending', 'paid', 'failed', 'refunded', 'partially_refunded'].includes(paymentStatus)) {
        return res.status(400).json({ message: 'Invalid payment status' });
      }
      
      const order = await Order.findById(id);
      
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }
      
      // Check if user owns the order
      if (order.user.toString() !== userId) {
        return res.status(401).json({ message: 'Not authorized to update this order' });
      }
      
      // Update payment status
      order.paymentStatus = paymentStatus;
      
      // Update payment details if provided
      if (order.payment) {
        if (transactionId) {
          order.payment.transactionId = transactionId;
        }
        if (gatewayTransactionId) {
          order.payment.gatewayTransactionId = gatewayTransactionId;
        }
        if (paymentStatus === 'paid' && !order.payment.paidAt) {
          order.payment.paidAt = Date.now();
        }
      }
      
      // If payment is completed, update order status if it's still pending
      if (paymentStatus === 'paid' && order.status === 'pending') {
        order.status = 'processing';
      }
      
      order.updatedAt = Date.now();
      
      await order.save();
      
      res.status(200).json({
        message: 'Payment status updated successfully',
        order
      });
    } catch (error) {
      console.error('Error updating payment status:', error);
      res.status(500).json({ message: 'Error updating payment status', error: error.message });
    }
  },

  /**
   * Process payment for an order
   */
  async processPayment(req, res) {
    try {
      const { id } = req.params;
      const { paymentMethodId } = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
      }
      
      if (!paymentMethodId) {
        return res.status(400).json({ message: 'Payment method ID is required' });
      }
      
      const order = await Order.findById(id);
      
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }
      
      // Check if user owns the order
      if (order.user.toString() !== userId) {
        return res.status(401).json({ message: 'Not authorized to process payment for this order' });
      }
      
      // Check if order is already paid
      if (order.paymentStatus === 'paid') {
        return res.status(400).json({ message: 'Order is already paid' });
      }
      
      // In a real implementation, this would process the payment through a payment gateway
      // For now, create a mock transaction
      
      // Create transaction record
      const transaction = new PaymentTransaction({
        user: userId,
        amount: order.total,
        currency: order.currency,
        status: 'completed',
        paymentMethod: paymentMethodId,
        paymentType: 'one_time',
        description: `Payment for order ${order.orderNumber}`,
        items: order.items.map(item => ({
          type: item.type,
          itemId: item.itemId,
          name: item.name,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.price,
          totalPrice: item.total
        })),
        gatewayTransactionId: `mock_${Date.now()}`
      });
      
      await transaction.save();
      
      // Update order
      order.paymentStatus = 'paid';
      order.status = 'processing';
      order.payment = {
        ...order.payment,
        paymentMethodId,
        transactionId: transaction._id,
        gatewayTransactionId: transaction.gatewayTransactionId,
        paidAt: Date.now()
      };
      
      await order.save();
      
      res.status(200).json({
        message: 'Payment processed successfully',
        order,
        transaction
      });
    } catch (error) {
      console.error('Error processing payment:', error);
      res.status(500).json({ message: 'Error processing payment', error: error.message });
    }
  },

  /**
   * Update fulfillment status
   */
  async updateFulfillmentStatus(req, res) {
    try {
      const { id } = req.params;
      const { fulfillmentStatus, items } = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
      }
      
      if (!fulfillmentStatus || !['unfulfilled', 'partially_fulfilled', 'fulfilled', 'cancelled'].includes(fulfillmentStatus)) {
        return res.status(400).json({ message: 'Invalid fulfillment status' });
      }
      
      const order = await Order.findById(id);
      
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }
      
      // Check if user owns the order
      if (order.user.toString() !== userId) {
        return res.status(401).json({ message: 'Not authorized to update this order' });
      }
      
      // Update fulfillment status
      order.fulfillmentStatus = fulfillmentStatus;
      
      // Add fulfillment record if items are provided
      if (items && items.length > 0) {
        order.fulfillments.push({
          items,
          status: 'success',
          fulfillmentMethod: 'automatic',
          fulfilledAt: Date.now(),
          fulfilledBy: userId
        });
      }
      
      // If order is fulfilled and payment is completed, update order status to completed
      if (fulfillmentStatus === 'fulfilled' && order.paymentStatus === 'paid' && order.status !== 'completed') {
        order.status = 'completed';
      }
      
      order.updatedAt = Date.now();
      
      await order.save();
      
      res.status(200).json({
        message: 'Fulfillment status updated successfully',
        order
      });
    } catch (error) {
      console.error('Error updating fulfillment status:', error);
      res.status(500).json({ message: 'Error updating fulfillment status', error: error.message });
    }
  },

  /**
   * Process refund for an order
   */
  async processRefund(req, res) {
    try {
      const { id } = req.params;
      const { amount, reason } = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
      }
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: 'Valid refund amount is required' });
      }
      
      const order = await Order.findById(id);
      
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }
      
      // Check if user owns the order
      if (order.user.toString() !== userId) {
        return res.status(401).json({ message: 'Not authorized to process refund for this order' });
      }
      
      // Check if order is paid
      if (order.paymentStatus !== 'paid') {
        return res.status(400).json({ message: 'Cannot refund an unpaid order' });
      }
      
      // Check if refund amount is valid
      if (amount > order.total) {
        return res.status(400).json({ message: 'Refund amount cannot exceed order total' });
      }
      
      // Calculate total refunded amount including previous refunds
      const totalRefunded = order.refunds.reduce((sum, refund) => sum + refund.amount, 0) + amount;
      
      // In a real implementation, this would process the refund through a payment gateway
      // For now, just record the refund
      
      // Add refund record
      order.refunds.push({
        amount,
        reason: reason || 'Customer request',
        transactionId: `refund_${Date.now()}`,
        refundedAt: Date.now(),
        refundedBy: userId
      });
      
      // Update payment status
      if (totalRefunded >= order.total) {
        order.paymentStatus = 'refunded';
        order.status = 'refunded';
      } else {
        order.paymentStatus = 'partially_refunded';
        order.status = 'partially_refunded';
      }
      
      order.updatedAt = Date.now();
      
      await order.save();
      
      res.status(200).json({
        message: 'Refund processed successfully',
        order
      });
    } catch (error) {
      console.error('Error processing refund:', error);
      res.status(500).json({ message: 'Error processing refund', error: error.message });
    }
  },

  /**
   * Cancel an order
   */
  async cancelOrder(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
      }
      
      const order = await Order.findById(id);
      
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }
      
      // Check if user owns the order
      if (order.user.toString() !== userId) {
        return res.status(401).json({ message: 'Not authorized to cancel this order' });
      }
      
      // Check if order can be cancelled
      if (['completed', 'refunded', 'cancelled'].includes(order.status)) {
        return res.status(400).json({ message: `Cannot cancel an order with status: ${order.status}` });
      }
      
      // Update order status
      order.status = 'cancelled';
      order.fulfillmentStatus = 'cancelled';
      order.internalNotes = order.internalNotes 
        ? `${order.internalNotes}\n\nCancelled: ${reason || 'No reason provided'}`
        : `Cancelled: ${reason || 'No reason provided'}`;
      
      order.updatedAt = Date.now();
      
      await order.save();
      
      res.status(200).json({
        message: 'Order cancelled successfully',
        order
      });
    } catch (error) {
      console.error('Error cancelling order:', error);
      res.status(500).json({ message: 'Error cancelling order', error: error.message });
    }
  },

  /**
   * Add note to an order
   */
  async addNote(req, res) {
    try {
      const { id } = req.params;
      const { note, isCustomerVisible } = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
      }
      
      if (!note) {
        return res.status(400).json({ message: 'Note content is required' });
      }
      
      const order = await Order.findById(id);
      
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }
      
      // Check if user owns the order
      if (order.user.toString() !== userId) {
        return res.status(401).json({ message: 'Not authorized to add notes to this order' });
      }
      
      // Add note to appropriate field
      if (isCustomerVisible) {
        order.customerNotes = order.customerNotes 
          ? `${order.customerNotes}\n\n${note}`
          : note;
      } else {
        order.internalNotes = order.internalNotes 
          ? `${order.internalNotes}\n\n${note}`
          : note;
      }
      
      order.updatedAt = Date.now();
      
      await order.save();
      
      res.status(200).json({
        message: 'Note added successfully',
        order
      });
    } catch (error) {
      console.error('Error adding note:', error);
      res.status(500).json({ message: 'Error adding note', error: error.message });
    }
  },

  /**
   * Get order statistics
   */
  async getOrderStats(req, res) {
    try {
      const userId = req.user.id;
      const { period = '30d' } = req.query;
      
      // Determine date range
      const endDate = new Date();
      let startDate = new Date();
      
      switch (period) {
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(startDate.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
        case 'all':
          startDate = new Date(0); // Beginning of time
          break;
        default:
          startDate.setDate(startDate.getDate() - 30);
      }
      
      // Get counts by status
      const statusCounts = await Order.aggregate([
        { $match: { 
          user: mongoose.Types.ObjectId(userId),
          createdAt: { $gte: startDate, $lte: endDate }
        }},
        { $group: { 
          _id: '$status', 
          count: { $sum: 1 },
          total: { $sum: '$total' }
        }}
      ]);
      
      // Get total revenue
      const revenue = await Order.aggregate([
        { $match: { 
          user: mongoose.Types.ObjectId(userId),
          paymentStatus: 'paid',
          createdAt: { $gte: startDate, $lte: endDate }
        }},
        { $group: { 
          _id: null, 
          total: { $sum: '$total' },
          count: { $sum: 1 }
        }}
      ]);
      
      // Get sales by item type
      const salesByType = await Order.aggregate([
        { $match: { 
          user: mongoose.Types.ObjectId(userId),
          status: { $in: ['processing', 'completed'] },
          createdAt: { $gte: startDate, $lte: endDate }
        }},
        { $unwind: '$items' },
        { $group: { 
          _id: '$items.type', 
          count: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.total' }
        }}
      ]);
      
      // Format the stats
      const stats = {
        period,
        dateRange: {
          start: startDate,
          end: endDate
        },
        orders: {
          total: statusCounts.reduce((sum, stat) => sum + stat.count, 0),
          byStatus: statusCounts.reduce((obj, stat) => {
            obj[stat._id] = { count: stat.count, total: stat.total };
            return obj;
          }, {})
        },
        revenue: revenue.length > 0 ? {
          total: revenue[0].total,
          orderCount: revenue[0].count,
          averageOrderValue: revenue[0].total / revenue[0].count
        } : {
          total: 0,
          orderCount: 0,
          averageOrderValue: 0
        },
        salesByType: salesByType.reduce((obj, stat) => {
          obj[stat._id] = { count: stat.count, revenue: stat.revenue };
          return obj;
        }, {})
      };
      
      res.status(200).json(stats);
    } catch (error) {
      console.error('Error getting order stats:', error);
      res.status(500).json({ message: 'Error getting order stats', error: error.message });
    }
  }
};

module.exports = orderController;
