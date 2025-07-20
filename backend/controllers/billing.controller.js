const { Invoice, Receipt } = require('../models/billing.model');
const { PaymentTransaction } = require('../models/payment.model');
const User = require('../models/user.model');
 


/**
 * Controller for billing and invoice management
 */
const billingController = {
  /**
   * Get all invoices for the current user
   */
  async getInvoices(req, res) {
    try {
      const userId = req.user.id;
      const { 
        status, 
        limit = 10, 
        page = 1, 
        sortBy = 'issueDate', 
        sortOrder = 'desc' 
      } = req.query;
      
      const query = { user: userId };
      
      // Apply status filter if provided
      if (status) {
        query.status = status;
      }
      
      const sort = {};
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const invoices = await Invoice.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('paymentMethod', 'type card.brand card.last4 paypal.email')
        .populate('paymentTransaction', 'status gatewayTransactionId');
      
      const total = await Invoice.countDocuments(query);
      
      res.status(200).json({
        invoices,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching invoices:', error);
      res.status(500).json({ message: 'Error fetching invoices', error: error.message });
    }
  },

  /**
   * Get invoice by ID
   */
  async getInvoice(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      const invoice = await Invoice.findOne({
        _id: id,
        user: userId
      })
      .populate('paymentMethod', 'type card.brand card.last4 paypal.email')
      .populate('paymentTransaction', 'status gatewayTransactionId');
      
      if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
      }
      
      res.status(200).json(invoice);
    } catch (error) {
      console.error('Error fetching invoice:', error);
      res.status(500).json({ message: 'Error fetching invoice', error: error.message });
    }
  },

  /**
   * Create a new invoice
   */
  async createInvoice(req, res) {
    try {
      const userId = req.user.id;
      const {
        items,
        status = 'draft',
        amount,
        tax = 0,
        discount = 0,
        currency = 'USD',
        billingAddress,
        dueDate,
        notes
      } = req.body;
      
      if (!items || !items.length || !amount || !dueDate) {
        return res.status(400).json({ 
          message: 'Items, amount, and due date are required' 
        });
      }
      
      // Calculate total amount
      const totalAmount = amount + tax - discount;
      
      // Create new invoice
      const invoice = new Invoice({
        user: userId,
        status,
        amount,
        tax,
        discount,
        totalAmount,
        currency,
        items,
        billingAddress,
        dueDate: new Date(dueDate),
        notes,
        metadata: req.body.metadata
      });
      
      await invoice.save();
      
      res.status(201).json(invoice);
    } catch (error) {
      console.error('Error creating invoice:', error);
      res.status(500).json({ message: 'Error creating invoice', error: error.message });
    }
  },

  /**
   * Update an invoice
   */
  async updateInvoice(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      // Find the invoice
      const invoice = await Invoice.findOne({
        _id: id,
        user: userId
      });
      
      if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
      }
      
      // Cannot update paid or cancelled invoices
      if (invoice.status === 'paid' || invoice.status === 'cancelled' || invoice.status === 'refunded') {
        return res.status(400).json({ 
          message: `Cannot update invoice with status: ${invoice.status}` 
        });
      }
      
      // Update fields
      if (updates.status) invoice.status = updates.status;
      if (updates.amount) invoice.amount = updates.amount;
      if (updates.tax) invoice.tax = updates.tax;
      if (updates.discount) invoice.discount = updates.discount;
      if (updates.dueDate) invoice.dueDate = new Date(updates.dueDate);
      if (updates.notes) invoice.notes = updates.notes;
      
      // Update items if provided
      if (updates.items && updates.items.length > 0) {
        invoice.items = updates.items;
      }
      
      // Update billing address if provided
      if (updates.billingAddress) {
        invoice.billingAddress = { ...invoice.billingAddress, ...updates.billingAddress };
      }
      
      // Update metadata if provided
      if (updates.metadata) {
        invoice.metadata = { ...invoice.metadata, ...updates.metadata };
      }
      
      // If status is changed to paid, record the payment date
      if (updates.status === 'paid' && invoice.status !== 'paid') {
        invoice.paidDate = new Date();
      }
      
      await invoice.save();
      
      res.status(200).json(invoice);
    } catch (error) {
      console.error('Error updating invoice:', error);
      res.status(500).json({ message: 'Error updating invoice', error: error.message });
    }
  },

  /**
   * Delete an invoice (only drafts can be deleted)
   */
  async deleteInvoice(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      // Find the invoice
      const invoice = await Invoice.findOne({
        _id: id,
        user: userId
      });
      
      if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
      }
      
      // Only draft invoices can be deleted
      if (invoice.status !== 'draft') {
        return res.status(400).json({ 
          message: 'Only draft invoices can be deleted' 
        });
      }
      
      await invoice.deleteOne();
      
      res.status(200).json({ message: 'Invoice deleted successfully' });
    } catch (error) {
      console.error('Error deleting invoice:', error);
      res.status(500).json({ message: 'Error deleting invoice', error: error.message });
    }
  },

  /**
   * Mark invoice as sent to customer
   */
  async markInvoiceAsSent(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      // Find the invoice
      const invoice = await Invoice.findOne({
        _id: id,
        user: userId
      });
      
      if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
      }
      
      // Update sent status
      invoice.sentToCustomer = true;
      invoice.sentDate = new Date();
      invoice.status = invoice.status === 'draft' ? 'pending' : invoice.status;
      
      await invoice.save();
      
      res.status(200).json({ 
        message: 'Invoice marked as sent',
        invoice
      });
    } catch (error) {
      console.error('Error marking invoice as sent:', error);
      res.status(500).json({ message: 'Error marking invoice as sent', error: error.message });
    }
  },

  /**
   * Send invoice reminder
   */
  async sendInvoiceReminder(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { method = 'email' } = req.body;
      
      // Find the invoice
      const invoice = await Invoice.findOne({
        _id: id,
        user: userId
      });
      
      if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
      }
      
      // Only send reminders for pending or overdue invoices
      if (invoice.status !== 'pending' && invoice.status !== 'overdue') {
        return res.status(400).json({ 
          message: 'Reminders can only be sent for pending or overdue invoices' 
        });
      }
      
      // In a real implementation, you would send an actual email/SMS here
      // For now, just record that a reminder was sent
      
      invoice.remindersSent.push({
        date: new Date(),
        method
      });
      
      await invoice.save();
      
      res.status(200).json({ 
        message: 'Invoice reminder sent',
        method,
        sentAt: new Date()
      });
    } catch (error) {
      console.error('Error sending invoice reminder:', error);
      res.status(500).json({ message: 'Error sending invoice reminder', error: error.message });
    }
  },

  /**
   * Pay an invoice
   */
  async payInvoice(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { paymentMethodId } = req.body;
      
      // Find the invoice
      const invoice = await Invoice.findOne({
        _id: id,
        user: userId
      });
      
      if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
      }
      
      // Check if invoice is already paid
      if (invoice.status === 'paid') {
        return res.status(400).json({ message: 'Invoice is already paid' });
      }
      
      // In a real implementation, process payment with a payment gateway
      // For now, create a mock transaction
      
      // Create transaction record
      const transaction = new PaymentTransaction({
        user: userId,
        amount: invoice.totalAmount,
        currency: invoice.currency,
        status: 'completed',
        paymentMethod: paymentMethodId,
        paymentType: 'one_time',
        description: `Payment for invoice ${invoice.invoiceNumber}`,
        items: invoice.items.map(item => ({
          type: item.type,
          itemId: item.itemId,
          name: item.name,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice
        })),
        gatewayTransactionId: `mock_${Date.now()}`
      });
      
      await transaction.save();
      
      // Update invoice
      invoice.status = 'paid';
      invoice.paidDate = new Date();
      invoice.paymentMethod = paymentMethodId;
      invoice.paymentTransaction = transaction._id;
      
      await invoice.save();
      
      // Create receipt
      const receipt = new Receipt({
        invoice: invoice._id,
        transaction: transaction._id,
        user: userId,
        amount: invoice.totalAmount,
        currency: invoice.currency,
        paymentMethod: transaction.paymentMethod,
        paymentDate: new Date(),
        items: invoice.items
      });
      
      await receipt.save();
      
      res.status(200).json({
        message: 'Invoice paid successfully',
        invoice,
        transaction,
        receipt
      });
    } catch (error) {
      console.error('Error paying invoice:', error);
      res.status(500).json({ message: 'Error paying invoice', error: error.message });
    }
  },

  /**
   * Get receipts for the current user
   */
  async getReceipts(req, res) {
    try {
      const userId = req.user.id;
      const { limit = 10, page = 1 } = req.query;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const receipts = await Receipt.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('invoice', 'invoiceNumber status')
        .populate('transaction', 'status');
      
      const total = await Receipt.countDocuments({ user: userId });
      
      res.status(200).json({
        receipts,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching receipts:', error);
      res.status(500).json({ message: 'Error fetching receipts', error: error.message });
    }
  },

  /**
   * Get a specific receipt
   */
  async getReceipt(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      const receipt = await Receipt.findOne({
        _id: id,
        user: userId
      })
      .populate('invoice', 'invoiceNumber status items')
      .populate('transaction', 'status gatewayTransactionId');
      
      if (!receipt) {
        return res.status(404).json({ message: 'Receipt not found' });
      }
      
      res.status(200).json(receipt);
    } catch (error) {
      console.error('Error fetching receipt:', error);
      res.status(500).json({ message: 'Error fetching receipt', error: error.message });
    }
  },

  /**
   * Get invoice statistics for dashboard
   */
  async getInvoiceStatistics(req, res) {
    try {
      const userId = req.user.id;
      
      // Use mock data for development/testing during rebranding
      const stats = mockData.billing_controller_stats || {
        pending: 0,
        overdue: 0,
        draft: 0,
        total: 0
      };
      
      // Original MongoDB aggregation code commented out during rebranding QA
      /*
      // Get counts by status
      const statusCounts = await Invoice.aggregate([
        { $match: { user: mongoose.Types.ObjectId(userId) } },
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ]);
      
      statusCounts.forEach(item => {
        stats[item._id] = item.count;
        stats.total += item.count;
      });
      */
      
      // Use mock data for amounts during rebranding QA
      const amounts = mockData.billing_controller_amounts || {
        paid: 0,
        pending: 0,
        overdue: 0,
        total: 0
      };
      
      // Original MongoDB aggregation code commented out during rebranding QA
      /*
      // Get total amounts
      const amountStats = await Invoice.aggregate([
        { $match: { user: mongoose.Types.ObjectId(userId) } },
        { $group: { 
          _id: "$status", 
          totalAmount: { $sum: "$totalAmount" } 
        }}
      ]);
      
      amountStats.forEach(item => {
        if (item._id === 'paid' || item._id === 'pending' || item._id === 'overdue') {
          amounts[item._id] = item.totalAmount;
          amounts.total += item.totalAmount;
        }
      });
      */
      
      res.status(200).json({
        counts: stats,
        amounts
      });
    } catch (error) {
      console.error('Error fetching invoice statistics:', error);
      res.status(500).json({ message: 'Error fetching invoice statistics', error: error.message });
    }
  }
};

module.exports = billingController;
