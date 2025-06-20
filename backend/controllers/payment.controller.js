const { PaymentMethod, PaymentTransaction } = require('../models/payment.model');
const User = require('../models/user.model');
 


/**
 const paymentController = mockData.payment_controller_paymentController;od.metadata = { ...paymentMethod.metadata, ...updates.metadata };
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
