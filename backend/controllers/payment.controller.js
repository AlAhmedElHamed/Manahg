const { PaymentMethod, PaymentTransaction } = require('../models/payment.model');
const User = require('../models/user.model');

/**
 * Controller for managing payment methods and transactions
 */
const paymentController = {
  /**
   * Get all payment methods for the current user
   */
  async getPaymentMethods(req, res) {
    try {
      const userId = req.user.id;
      
      const paymentMethods = await PaymentMethod.find({
        user: userId,
        deletedAt: null
      }).sort({ isDefault: -1, createdAt: -1 });
      
      res.status(200).json(paymentMethods);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      res.status(500).json({ message: 'Error fetching payment methods', error: error.message });
    }
  },

  /**
   * Get a specific payment method
   */
  async getPaymentMethod(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      const paymentMethod = await PaymentMethod.findOne({
        _id: id,
        user: userId,
        deletedAt: null
      });
      
      if (!paymentMethod) {
        return res.status(404).json({ message: 'Payment method not found' });
      }
      
      res.status(200).json(paymentMethod);
    } catch (error) {
      console.error('Error fetching payment method:', error);
      res.status(500).json({ message: 'Error fetching payment method', error: error.message });
    }
  },

  /**
   * Add a new payment method
   */
  async addPaymentMethod(req, res) {
    try {
      const userId = req.user.id;
      const paymentData = req.body;
      
      // Check if this should be the default method
      const isDefault = paymentData.isDefault || false;
      
      // If this is set as default, update existing default methods
      if (isDefault) {
        await PaymentMethod.updateMany(
          { user: userId, isDefault: true, deletedAt: null },
          { $set: { isDefault: false } }
        );
      }
      
      // Create new payment method
      const paymentMethod = new PaymentMethod({
        user: userId,
        type: paymentData.type,
        isDefault,
        // Card details
        card: paymentData.type === 'card' ? {
          brand: paymentData.card.brand,
          last4: paymentData.card.last4,
          expMonth: paymentData.card.expMonth,
          expYear: paymentData.card.expYear,
          cardholderName: paymentData.card.cardholderName,
          fingerprint: paymentData.card.fingerprint
        } : undefined,
        // PayPal details
        paypal: paymentData.type === 'paypal' ? {
          email: paymentData.paypal.email
        } : undefined,
        // Bank transfer details
        bankTransfer: paymentData.type === 'bank_transfer' ? {
          accountName: paymentData.bankTransfer.accountName,
          accountNumber: paymentData.bankTransfer.accountNumber,
          routingNumber: paymentData.bankTransfer.routingNumber,
          bankName: paymentData.bankTransfer.bankName,
          swift: paymentData.bankTransfer.swift
        } : undefined,
        // Crypto details
        crypto: paymentData.type === 'crypto' ? {
          walletType: paymentData.crypto.walletType,
          walletAddress: paymentData.crypto.walletAddress
        } : undefined,
        // Gateway info
        gatewayId: paymentData.gatewayId,
        gatewayPaymentMethodId: paymentData.gatewayPaymentMethodId,
        metadata: paymentData.metadata
      });
      
      await paymentMethod.save();
      
      // If this is the first payment method, set it as default
      const count = await PaymentMethod.countDocuments({ 
        user: userId, 
        deletedAt: null 
      });
      
      if (count === 1 && !isDefault) {
        paymentMethod.isDefault = true;
        await paymentMethod.save();
      }
      
      res.status(201).json(paymentMethod);
    } catch (error) {
      console.error('Error adding payment method:', error);
      res.status(500).json({ message: 'Error adding payment method', error: error.message });
    }
  },

  /**
   * Update a payment method
   */
  async updatePaymentMethod(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      // Find the payment method
      const paymentMethod = await PaymentMethod.findOne({
        _id: id,
        user: userId,
        deletedAt: null
      });
      
      if (!paymentMethod) {
        return res.status(404).json({ message: 'Payment method not found' });
      }
      
      // Check if we're updating the default status
      if (updates.isDefault && !paymentMethod.isDefault) {
        // Update other default methods
        await PaymentMethod.updateMany(
          { user: userId, isDefault: true, deletedAt: null },
          { $set: { isDefault: false } }
        );
        
        paymentMethod.isDefault = true;
      }
      
      // Update fields based on payment method type
      if (updates.card && paymentMethod.type === 'card') {
        if (updates.card.expMonth) paymentMethod.card.expMonth = updates.card.expMonth;
        if (updates.card.expYear) paymentMethod.card.expYear = updates.card.expYear;
        if (updates.card.cardholderName) paymentMethod.card.cardholderName = updates.card.cardholderName;
      }
      
      if (updates.paypal && paymentMethod.type === 'paypal') {
        if (updates.paypal.email) paymentMethod.paypal.email = updates.paypal.email;
      }
      
      if (updates.bankTransfer && paymentMethod.type === 'bank_transfer') {
        Object.assign(paymentMethod.bankTransfer, updates.bankTransfer);
      }
      
      if (updates.crypto && paymentMethod.type === 'crypto') {
        Object.assign(paymentMethod.crypto, updates.crypto);
      }
      
      // Update metadata if provided
      if (updates.metadata) {
        paymentMethod.metadata = { ...paymentMethod.metadata, ...updates.metadata };
      }
      
      paymentMethod.updatedAt = Date.now();
      await paymentMethod.save();
      
      res.status(200).json(paymentMethod);
    } catch (error) {
      console.error('Error updating payment method:', error);
      res.status(500).json({ message: 'Error updating payment method', error: error.message });
    }
  },

  /**
   * Delete a payment method (soft delete)
   */
  async deletePaymentMethod(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      // Find the payment method
      const paymentMethod = await PaymentMethod.findOne({
        _id: id,
        user: userId,
        deletedAt: null
      });
      
      if (!paymentMethod) {
        return res.status(404).json({ message: 'Payment method not found' });
      }
      
      // Check if it's the default and there are other methods
      if (paymentMethod.isDefault) {
        const otherMethods = await PaymentMethod.find({
          user: userId,
          _id: { $ne: id },
          deletedAt: null
        }).sort({ createdAt: -1 }).limit(1);
        
        // If there's another method, make it the default
        if (otherMethods.length > 0) {
          otherMethods[0].isDefault = true;
          await otherMethods[0].save();
        }
      }
      
      // Perform soft delete
      paymentMethod.deletedAt = new Date();
      paymentMethod.isDefault = false;
      await paymentMethod.save();
      
      res.status(200).json({ message: 'Payment method deleted successfully' });
    } catch (error) {
      console.error('Error deleting payment method:', error);
      res.status(500).json({ message: 'Error deleting payment method', error: error.message });
    }
  },

  /**
   * Set a payment method as default
   */
  async setDefaultPaymentMethod(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      // Find the payment method
      const paymentMethod = await PaymentMethod.findOne({
        _id: id,
        user: userId,
        deletedAt: null
      });
      
      if (!paymentMethod) {
        return res.status(404).json({ message: 'Payment method not found' });
      }
      
      // Already default?
      if (paymentMethod.isDefault) {
        return res.status(200).json(paymentMethod);
      }
      
      // Update other default methods
      await PaymentMethod.updateMany(
        { user: userId, isDefault: true, deletedAt: null },
        { $set: { isDefault: false } }
      );
      
      // Set this one as default
      paymentMethod.isDefault = true;
      paymentMethod.updatedAt = Date.now();
      await paymentMethod.save();
      
      res.status(200).json(paymentMethod);
    } catch (error) {
      console.error('Error setting default payment method:', error);
      res.status(500).json({ message: 'Error setting default payment method', error: error.message });
    }
  },

  /**
   * Process a payment
   */
  async processPayment(req, res) {
    try {
      const userId = req.user.id;
      const {
        amount,
        currency = 'USD',
        paymentMethodId,
        paymentType,
        description,
        items
      } = req.body;
      
      if (!amount || !paymentMethodId || !paymentType) {
        return res.status(400).json({ 
          message: 'Amount, payment method ID, and payment type are required' 
        });
      }
      
      // Find the payment method
      const paymentMethod = await PaymentMethod.findOne({
        _id: paymentMethodId,
        user: userId,
        deletedAt: null
      });
      
      if (!paymentMethod) {
        return res.status(404).json({ message: 'Payment method not found' });
      }
      
      // In a real implementation, you would integrate with a payment gateway here
      // For now, we'll create a mock transaction
      
      // Create the transaction record
      const transaction = new PaymentTransaction({
        user: userId,
        amount,
        currency,
        status: 'completed', // This would normally be 'pending' until confirmed
        paymentMethod: paymentMethodId,
        paymentType,
        description,
        items: items || [],
        // Mock gateway data
        gatewayTransactionId: `mock_${Date.now()}`,
        gatewayResponse: { success: true, status: 'approved' }
      });
      
      await transaction.save();
      
      res.status(200).json({
        success: true,
        transaction
      });
    } catch (error) {
      console.error('Error processing payment:', error);
      res.status(500).json({ message: 'Error processing payment', error: error.message });
    }
  },

  /**
   * Get payment history for the current user
   */
  async getPaymentHistory(req, res) {
    try {
      const userId = req.user.id;
      const { limit = 10, page = 1, status } = req.query;
      
      const query = { user: userId };
      
      // Filter by status if provided
      if (status) {
        query.status = status;
      }
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const transactions = await PaymentTransaction.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('paymentMethod');
      
      const total = await PaymentTransaction.countDocuments(query);
      
      res.status(200).json({
        transactions,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching payment history:', error);
      res.status(500).json({ message: 'Error fetching payment history', error: error.message });
    }
  },

  /**
   * Get a specific transaction
   */
  async getTransaction(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      const transaction = await PaymentTransaction.findOne({
        _id: id,
        user: userId
      }).populate('paymentMethod');
      
      if (!transaction) {
        return res.status(404).json({ message: 'Transaction not found' });
      }
      
      res.status(200).json(transaction);
    } catch (error) {
      console.error('Error fetching transaction:', error);
      res.status(500).json({ message: 'Error fetching transaction', error: error.message });
    }
  }
};

module.exports = paymentController;
