const { PaymentMethod, PaymentTransaction } = require('../models/payment.model');
const User = require('../models/user.model');
const stripeService = require('../services/stripe.service');
const config = require('../config/config');

/**
 * Payment validation utilities
 */
const PaymentValidation = {
  /**
   * Validate payment amount
   */
  validateAmount(amount, currency = 'USD') {
    const errors = [];
    
    if (!amount || typeof amount !== 'number') {
      errors.push('Amount must be a valid number');
      return { isValid: false, errors };
    }
    
    if (amount <= 0) {
      errors.push('Amount must be greater than zero');
    }
    
    // Currency-specific minimum amounts
    const minimums = {
      'USD': 0.50,
      'EUR': 0.50,
      'GBP': 0.30,
      'EGP': 10.00,
      'AED': 2.00
    };
    
    const minAmount = minimums[currency] || 0.50;
    if (amount < minAmount) {
      errors.push(`Amount must be at least ${minAmount} ${currency}`);
    }
    
    // Maximum amount check (prevent fraud)
    const maxAmount = currency === 'EGP' ? 100000 : 10000; // 10k USD or 100k EGP
    if (amount > maxAmount) {
      errors.push(`Amount cannot exceed ${maxAmount} ${currency}`);
    }
    
    return { isValid: errors.length === 0, errors };
  },
  
  /**
   * Validate currency
   */
  validateCurrency(currency) {
    const supportedCurrencies = ['USD', 'EUR', 'GBP', 'EGP', 'AED', 'SAR'];
    
    if (!currency || typeof currency !== 'string') {
      return { isValid: false, errors: ['Currency is required'] };
    }
    
    if (!supportedCurrencies.includes(currency.toUpperCase())) {
      return { 
        isValid: false, 
        errors: [`Currency ${currency} is not supported. Supported currencies: ${supportedCurrencies.join(', ')}`] 
      };
    }
    
    return { isValid: true, errors: [] };
  },
  
  /**
   * Validate payment method
   */
  async validatePaymentMethod(paymentMethodId, userId) {
    const errors = [];
    
    if (!paymentMethodId) {
      errors.push('Payment method ID is required');
      return { isValid: false, errors, paymentMethod: null };
    }
    
    try {
      const paymentMethod = await PaymentMethod.findOne({
        _id: paymentMethodId,
        user: userId,
        deletedAt: null
      });
      
      if (!paymentMethod) {
        errors.push('Payment method not found or not accessible');
        return { isValid: false, errors, paymentMethod: null };
      }
      
      if (!paymentMethod.isActive) {
        errors.push('Payment method is inactive');
      }
      
      // Check if payment method is expired (for cards)
      if (paymentMethod.type === 'card' && paymentMethod.card) {
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth() + 1;
        
        if (paymentMethod.card.expYear < currentYear || 
            (paymentMethod.card.expYear === currentYear && paymentMethod.card.expMonth < currentMonth)) {
          errors.push('Payment method has expired');
        }
      }
      
      return { 
        isValid: errors.length === 0, 
        errors, 
        paymentMethod: errors.length === 0 ? paymentMethod : null 
      };
    } catch (error) {
      return { 
        isValid: false, 
        errors: ['Error validating payment method'], 
        paymentMethod: null 
      };
    }
  },
  
  /**
   * Validate payment type
   */
  validatePaymentType(paymentType) {
    const validTypes = ['one_time', 'subscription', 'installment', 'marketplace'];
    
    if (!paymentType) {
      return { isValid: false, errors: ['Payment type is required'] };
    }
    
    if (!validTypes.includes(paymentType)) {
      return { 
        isValid: false, 
        errors: [`Invalid payment type. Valid types: ${validTypes.join(', ')}`] 
      };
    }
    
    return { isValid: true, errors: [] };
  },
  
  /**
   * Validate payment items
   */
  validatePaymentItems(items, totalAmount) {
    const errors = [];
    
    if (!items || !Array.isArray(items)) {
      return { isValid: true, errors: [] }; // Items are optional
    }
    
    if (items.length === 0) {
      return { isValid: true, errors: [] };
    }
    
    let calculatedTotal = 0;
    
    items.forEach((item, index) => {
      if (!item.name || typeof item.name !== 'string') {
        errors.push(`Item ${index + 1}: Name is required`);
      }
      
      if (!item.quantity || typeof item.quantity !== 'number' || item.quantity <= 0) {
        errors.push(`Item ${index + 1}: Valid quantity is required`);
      }
      
      if (!item.unitPrice || typeof item.unitPrice !== 'number' || item.unitPrice <= 0) {
        errors.push(`Item ${index + 1}: Valid unit price is required`);
      }
      
      if (item.quantity && item.unitPrice) {
        const itemTotal = item.quantity * item.unitPrice;
        calculatedTotal += itemTotal;
        
        if (item.totalPrice && Math.abs(item.totalPrice - itemTotal) > 0.01) {
          errors.push(`Item ${index + 1}: Total price doesn't match quantity × unit price`);
        }
      }
    });
    
    // Verify total amount matches items total (with 1 cent tolerance for rounding)
    if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
      errors.push('Total amount doesn\'t match sum of item prices');
    }
    
    return { isValid: errors.length === 0, errors };
  }
};

/**
 * Enhanced error handling utilities
 */
const PaymentErrorHandler = {
  /**
   * Handle Stripe-specific errors
   */
  handleStripeError(error) {
    const errorMap = {
      'card_declined': {
        message: 'Your card was declined. Please try a different payment method.',
        code: 'CARD_DECLINED',
        userAction: 'Try different card or contact your bank'
      },
      'insufficient_funds': {
        message: 'Insufficient funds. Please check your account balance.',
        code: 'INSUFFICIENT_FUNDS',
        userAction: 'Add funds to your account or use a different payment method'
      },
      'expired_card': {
        message: 'Your card has expired. Please use a different payment method.',
        code: 'EXPIRED_CARD',
        userAction: 'Update your payment method with a valid card'
      },
      'incorrect_cvc': {
        message: 'Your card\'s security code is incorrect.',
        code: 'INCORRECT_CVC',
        userAction: 'Check your card\'s security code and try again'
      },
      'processing_error': {
        message: 'An error occurred while processing your payment. Please try again.',
        code: 'PROCESSING_ERROR',
        userAction: 'Try again in a few minutes'
      },
      'rate_limit': {
        message: 'Too many requests. Please wait a moment and try again.',
        code: 'RATE_LIMIT',
        userAction: 'Wait a few minutes before trying again'
      }
    };
    
    const stripeErrorType = error.type || error.code;
    const mappedError = errorMap[stripeErrorType];
    
    if (mappedError) {
      return {
        message: mappedError.message,
        code: mappedError.code,
        userAction: mappedError.userAction,
        originalError: error.message
      };
    }
    
    return {
      message: 'An unexpected payment error occurred. Please try again.',
      code: 'UNKNOWN_ERROR',
      userAction: 'Contact support if the problem persists',
      originalError: error.message
    };
  },
  
  /**
   * Handle validation errors
   */
  handleValidationErrors(validationResults) {
    const allErrors = [];
    
    validationResults.forEach(result => {
      if (!result.isValid) {
        allErrors.push(...result.errors);
      }
    });
    
    return {
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      errors: allErrors,
      userAction: 'Please correct the highlighted fields and try again'
    };
  },
  
  /**
   * Log payment errors for monitoring
   */
  logPaymentError(error, context) {
    const logData = {
      timestamp: new Date().toISOString(),
      error: {
        message: error.message,
        stack: error.stack,
        code: error.code
      },
      context: {
        userId: context.userId,
        paymentMethodId: context.paymentMethodId,
        amount: context.amount,
        currency: context.currency,
        paymentType: context.paymentType
      }
    };
    
    console.error('Payment Error:', JSON.stringify(logData, null, 2));
    
    // In production, send to monitoring service (e.g., Sentry, DataDog)
    // monitoringService.captureException(error, logData);
  }
};
/**
 * Main payment controller object
 */
const paymentController = {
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
      
      // Update allowed fields
      const allowedUpdates = ['nickname', 'isDefault', 'metadata'];
      allowedUpdates.forEach(field => {
        if (updates[field] !== undefined) {
          paymentMethod[field] = updates[field];
        }
      });
      
      // Handle metadata merge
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
   * Process a payment with enhanced validation and error handling
   */
  async processPayment(req, res) {
    const userId = req.user.id;
    const {
      amount,
      currency = 'USD',
      paymentMethodId,
      paymentType,
      description,
      items,
      vendorId, // For marketplace payments
      confirmationMethod = 'automatic'
    } = req.body;
    
    try {
      // Comprehensive validation
      const validationResults = [
        PaymentValidation.validateAmount(amount, currency),
        PaymentValidation.validateCurrency(currency),
        PaymentValidation.validatePaymentType(paymentType),
        await PaymentValidation.validatePaymentMethod(paymentMethodId, userId),
        PaymentValidation.validatePaymentItems(items, amount)
      ];
      
      // Check if any validation failed
      const hasValidationErrors = validationResults.some(result => !result.isValid);
      if (hasValidationErrors) {
        const errorResponse = PaymentErrorHandler.handleValidationErrors(validationResults);
        return res.status(400).json(errorResponse);
      }
      
      // Get validated payment method
      const paymentMethod = validationResults[3].paymentMethod;

      // Get user information for Stripe customer
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ 
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        });
      }

      // Create or retrieve Stripe customer
      const customerResult = await stripeService.createOrRetrieveCustomer({
        email: user.email,
        name: user.name,
        userId: userId
      });

      if (!customerResult.success) {
        const errorContext = {
          userId,
          paymentMethodId,
          amount,
          currency,
          paymentType
        };
        
        PaymentErrorHandler.logPaymentError(
          new Error(`Customer creation failed: ${customerResult.error}`),
          errorContext
        );
        
        return res.status(400).json({ 
          message: 'Failed to create customer profile', 
          code: 'CUSTOMER_CREATION_FAILED',
          userAction: 'Please verify your account information and try again'
        });
      }

      // Create transaction record first
      const transaction = new PaymentTransaction({
        user: userId,
        amount,
        currency,
        status: 'pending',
        paymentMethod: paymentMethodId,
        paymentType,
        description,
        items: items || [],
        metadata: {
          validationPassed: true,
          customerCreated: true
        }
      });

      await transaction.save();

      // Create payment intent with Stripe
      const metadata = {
        transactionId: transaction._id.toString(),
        userId: userId.toString(),
        paymentType
      };

      if (vendorId) {
        metadata.vendorId = vendorId;
      }

      const paymentIntentResult = await stripeService.createPaymentIntent({
        amount,
        currency,
        paymentMethodId: paymentMethod.gatewayPaymentMethodId,
        customerId: customerResult.customer.id,
        metadata,
        confirmationMethod
      });

      if (!paymentIntentResult.success) {
        // Handle Stripe-specific errors
        const stripeError = PaymentErrorHandler.handleStripeError(paymentIntentResult.error);
        
        // Log the error for monitoring
        PaymentErrorHandler.logPaymentError(
          new Error(`Payment intent creation failed: ${paymentIntentResult.error}`),
          { userId, paymentMethodId, amount, currency, paymentType }
        );
        
        // Update transaction status to failed
        transaction.status = 'failed';
        transaction.gatewayResponse = { error: paymentIntentResult.error };
        await transaction.save();
        
        return res.status(400).json({
          message: stripeError.message,
          code: stripeError.code,
          userAction: stripeError.userAction,
          transactionId: transaction._id
        });
      }

      // Update transaction with Stripe payment intent ID
      transaction.gatewayTransactionId = paymentIntentResult.paymentIntent.id;
      transaction.status = 'processing';
      transaction.gatewayResponse = paymentIntentResult.paymentIntent;
      await transaction.save();
      
      res.status(200).json({
        success: true,
        transaction,
        clientSecret: paymentIntentResult.clientSecret,
        paymentIntent: paymentIntentResult.paymentIntent
      });
    } catch (error) {
      console.error('Error processing payment:', error);
      res.status(500).json({ message: 'Error processing payment', error: error.message });
    }
  },

  /**
   * Confirm a payment intent
   */
  async confirmPayment(req, res) {
    try {
      const { paymentIntentId, paymentMethodId } = req.body;
      const userId = req.user.id;
      
      if (!paymentIntentId) {
        return res.status(400).json({ message: 'Payment intent ID is required' });
      }
      
      // Find the transaction
      const transaction = await PaymentTransaction.findOne({
        gatewayTransactionId: paymentIntentId,
        user: userId
      });
      
      if (!transaction) {
        return res.status(404).json({ message: 'Transaction not found' });
      }
      
      const confirmParams = {};
      if (paymentMethodId) {
        confirmParams.payment_method = paymentMethodId;
      }
      
      const result = await stripeService.confirmPaymentIntent(paymentIntentId, confirmParams);
      
      if (!result.success) {
        transaction.status = 'failed';
        transaction.gatewayResponse = { error: result.error };
        await transaction.save();
        
        return res.status(400).json({ 
          message: 'Failed to confirm payment', 
          error: result.error 
        });
      }
      
      // Update transaction status
      transaction.status = result.paymentIntent.status === 'succeeded' ? 'completed' : 'processing';
      transaction.gatewayResponse = result.paymentIntent;
      await transaction.save();
      
      res.status(200).json({
        success: true,
        transaction,
        paymentIntent: result.paymentIntent
      });
    } catch (error) {
      console.error('Error confirming payment:', error);
      res.status(500).json({ message: 'Error confirming payment', error: error.message });
    }
  },

  /**
   * Process a refund
   */
  async processRefund(req, res) {
    try {
      const { transactionId } = req.params;
      const { amount, reason = 'requested_by_customer' } = req.body;
      const userId = req.user.id;
      
      // Find the transaction
      const transaction = await PaymentTransaction.findOne({
        _id: transactionId,
        user: userId,
        status: 'completed'
      });
      
      if (!transaction) {
        return res.status(404).json({ message: 'Transaction not found or not eligible for refund' });
      }
      
      // Check if already fully refunded
      if (transaction.refundedAmount >= transaction.amount) {
        return res.status(400).json({ message: 'Transaction already fully refunded' });
      }
      
      const refundAmount = amount || (transaction.amount - transaction.refundedAmount);
      
      // Process refund with Stripe
      const refundResult = await stripeService.processRefund(
        transaction.gatewayTransactionId,
        refundAmount,
        reason
      );
      
      if (!refundResult.success) {
        return res.status(400).json({ 
          message: 'Failed to process refund', 
          error: refundResult.error 
        });
      }
      
      // Update transaction with refund information
      transaction.refundedAmount += refundAmount;
      transaction.refunds.push({
        amount: refundAmount,
        reason,
        status: 'completed',
        gatewayRefundId: refundResult.refund.id
      });
      
      // Update transaction status
      if (transaction.refundedAmount >= transaction.amount) {
        transaction.status = 'refunded';
      } else {
        transaction.status = 'partially_refunded';
      }
      
      await transaction.save();
      
      res.status(200).json({
        success: true,
        transaction,
        refund: refundResult.refund
      });
    } catch (error) {
      console.error('Error processing refund:', error);
      res.status(500).json({ message: 'Error processing refund', error: error.message });
    }
  },

  /**
   * Create a subscription
   */
  async createSubscription(req, res) {
    try {
      const userId = req.user.id;
      const {
        priceId,
        paymentMethodId,
        trialPeriodDays,
        metadata = {}
      } = req.body;
      
      if (!priceId || !paymentMethodId) {
        return res.status(400).json({ 
          message: 'Price ID and payment method ID are required' 
        });
      }
      
      // Get user information
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Create or retrieve Stripe customer
      const customerResult = await stripeService.createOrRetrieveCustomer({
        email: user.email,
        name: user.name,
        userId: userId
      });
      
      if (!customerResult.success) {
        const errorContext = {
          userId,
          paymentMethodId: defaultPaymentMethod._id,
          amount,
          currency,
          paymentType
        };
        
        PaymentErrorHandler.logPaymentError(
          new Error(`One-click customer creation failed: ${customerResult.error}`),
          errorContext
        );
        
        return res.status(400).json({ 
          message: 'Failed to create customer profile for one-click payment',
          code: 'CUSTOMER_CREATION_FAILED',
          userAction: 'Please verify your account information and try again'
        });
      }
      
      // Create subscription
      const subscriptionResult = await stripeService.createSubscription({
        customerId: customerResult.customer.id,
        priceId,
        paymentMethodId,
        trialPeriodDays,
        metadata: {
          userId: userId.toString(),
          ...metadata
        }
      });
      
      if (!subscriptionResult.success) {
        return res.status(400).json({ 
          message: 'Failed to create subscription', 
          error: subscriptionResult.error 
        });
      }
      
      res.status(200).json({
        success: true,
        subscription: subscriptionResult.subscription,
        clientSecret: subscriptionResult.clientSecret
      });
    } catch (error) {
      console.error('Error creating subscription:', error);
      res.status(500).json({ message: 'Error creating subscription', error: error.message });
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
  },

  /**
   * One-click payment for returning customers with enhanced validation
   * Uses the user's default payment method for instant checkout
   */
  async oneClickPayment(req, res) {
    const userId = req.user.id;
    const {
      amount,
      currency = 'USD',
      paymentType,
      description,
      items,
      vendorId, // For marketplace payments
      autoConfirm = true // Automatically confirm payment for one-click
    } = req.body;
    
    try {
      // Validate basic payment parameters
      const basicValidationResults = [
        PaymentValidation.validateAmount(amount, currency),
        PaymentValidation.validateCurrency(currency),
        PaymentValidation.validatePaymentType(paymentType),
        PaymentValidation.validatePaymentItems(items, amount)
      ];
      
      // Check if any validation failed
      const hasValidationErrors = basicValidationResults.some(result => !result.isValid);
      if (hasValidationErrors) {
        const errorResponse = PaymentErrorHandler.handleValidationErrors(basicValidationResults);
        return res.status(400).json(errorResponse);
      }
      
      // Find the user's default payment method
      const defaultPaymentMethod = await PaymentMethod.findOne({
        user: userId,
        isDefault: true,
        deletedAt: null
      });
      
      if (!defaultPaymentMethod) {
        return res.status(404).json({ 
          message: 'No default payment method found. Please add a payment method first.',
          code: 'NO_DEFAULT_PAYMENT_METHOD',
          userAction: 'Add a payment method and set it as default to enable one-click payments'
        });
      }
      
      // Validate the default payment method
      const paymentMethodValidation = await PaymentValidation.validatePaymentMethod(
        defaultPaymentMethod._id, 
        userId
      );
      
      if (!paymentMethodValidation.isValid) {
        return res.status(400).json({
          message: 'Default payment method is invalid',
          code: 'INVALID_DEFAULT_PAYMENT_METHOD',
          errors: paymentMethodValidation.errors,
          userAction: 'Please update your default payment method'
        });
      }

      // Get user information for Stripe customer
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Create or retrieve Stripe customer
      const customerResult = await stripeService.createOrRetrieveCustomer({
        email: user.email,
        name: user.name,
        userId: userId
      });

      if (!customerResult.success) {
        return res.status(400).json({ 
          message: 'Failed to create customer', 
          error: customerResult.error 
        });
      }

      // Create transaction record
      const transaction = new PaymentTransaction({
        user: userId,
        amount,
        currency,
        status: 'pending',
        paymentMethod: defaultPaymentMethod._id,
        paymentType,
        description,
        items: items || [],
        metadata: {
          oneClickPayment: true,
          processingMethod: 'one_click'
        }
      });

      await transaction.save();

      // Create payment intent with Stripe
      const metadata = {
        transactionId: transaction._id.toString(),
        userId: userId.toString(),
        paymentType,
        oneClickPayment: 'true'
      };

      if (vendorId) {
        metadata.vendorId = vendorId;
      }

      const paymentIntentResult = await stripeService.createPaymentIntent({
        amount,
        currency,
        paymentMethodId: defaultPaymentMethod.gatewayPaymentMethodId,
        customerId: customerResult.customer.id,
        metadata,
        confirmationMethod: autoConfirm ? 'automatic' : 'manual'
      });

      if (!paymentIntentResult.success) {
        // Handle Stripe-specific errors for one-click payment
        const stripeError = PaymentErrorHandler.handleStripeError(paymentIntentResult.error);
        
        // Log the error for monitoring
        PaymentErrorHandler.logPaymentError(
          new Error(`One-click payment intent creation failed: ${paymentIntentResult.error}`),
          {
            userId,
            paymentMethodId: defaultPaymentMethod._id,
            amount,
            currency,
            paymentType,
            transactionId: transaction._id
          }
        );
        
        // Update transaction status to failed
        transaction.status = 'failed';
        transaction.gatewayResponse = { error: paymentIntentResult.error };
        await transaction.save();
        
        return res.status(400).json({
          message: stripeError.message,
          code: stripeError.code,
          userAction: stripeError.userAction,
          transactionId: transaction._id
        });
      }

      // Update transaction with Stripe payment intent ID
      transaction.gatewayTransactionId = paymentIntentResult.paymentIntent.id;
      transaction.status = 'processing';
      transaction.gatewayResponse = paymentIntentResult.paymentIntent;
      await transaction.save();

      // If auto-confirm is enabled, attempt to confirm the payment immediately
      if (autoConfirm) {
        try {
          const confirmResult = await stripeService.confirmPaymentIntent(
            paymentIntentResult.paymentIntent.id,
            {
              payment_method: defaultPaymentMethod.gatewayPaymentMethodId
            }
          );

          if (confirmResult.success) {
            // Update transaction status based on payment intent status
            transaction.status = confirmResult.paymentIntent.status === 'succeeded' ? 'completed' : 'processing';
            transaction.gatewayResponse = confirmResult.paymentIntent;
            await transaction.save();

            // Update user's last successful payment timestamp
            user.lastSuccessfulPayment = new Date();
            await user.save();

            return res.status(200).json({
              success: true,
              message: 'Payment processed successfully',
              transaction,
              paymentIntent: confirmResult.paymentIntent,
              oneClickPayment: true
            });
          } else {
            // Confirmation failed, but payment intent was created
            transaction.status = 'requires_action';
            transaction.gatewayResponse = { 
              ...transaction.gatewayResponse, 
              confirmationError: confirmResult.error 
            };
            await transaction.save();

            return res.status(200).json({
              success: false,
              message: 'Payment requires additional action',
              transaction,
              clientSecret: paymentIntentResult.clientSecret,
              requiresAction: true,
              oneClickPayment: true
            });
          }
        } catch (confirmError) {
          console.error('Error confirming one-click payment:', confirmError);
          // Fall back to manual confirmation
          transaction.status = 'requires_confirmation';
          await transaction.save();
        }
      }
      
      res.status(200).json({
        success: true,
        message: 'Payment intent created successfully',
        transaction,
        clientSecret: paymentIntentResult.clientSecret,
        paymentIntent: paymentIntentResult.paymentIntent,
        oneClickPayment: true,
        requiresConfirmation: !autoConfirm
      });
    } catch (error) {
      // Log the error with context
      PaymentErrorHandler.logPaymentError(error, {
        userId,
        amount,
        currency,
        paymentType,
        operation: 'oneClickPayment'
      });
      
      res.status(500).json({ 
        message: 'Internal server error during one-click payment',
        code: 'ONE_CLICK_PAYMENT_ERROR',
        userAction: 'Please try again or contact support if the issue persists'
      });
    }
  },

  /**
   * Check if user is eligible for one-click payments
   */
  async checkOneClickEligibility(req, res) {
    try {
      const userId = req.user.id;
      
      // Check if user has a default payment method
      const defaultPaymentMethod = await PaymentMethod.findOne({
        user: userId,
        isDefault: true,
        deletedAt: null
      });
      
      // Check if user has successful payment history
      const successfulPayments = await PaymentTransaction.countDocuments({
        user: userId,
        status: 'completed'
      });
      
      // Get user information
      const user = await User.findById(userId);
      
      const isEligible = !!defaultPaymentMethod && successfulPayments > 0;
      
      res.status(200).json({
        eligible: isEligible,
        hasDefaultPaymentMethod: !!defaultPaymentMethod,
        successfulPaymentsCount: successfulPayments,
        lastSuccessfulPayment: user?.lastSuccessfulPayment || null,
        defaultPaymentMethod: defaultPaymentMethod ? {
          id: defaultPaymentMethod._id,
          type: defaultPaymentMethod.type,
          last4: defaultPaymentMethod.card?.last4 || null,
          brand: defaultPaymentMethod.card?.brand || null
        } : null
      });
    } catch (error) {
      console.error('Error checking one-click eligibility:', error);
      res.status(500).json({ 
        message: 'Error checking one-click eligibility', 
        error: error.message 
      });
    }
  },

  /**
   * Handle payment success for funnel transactions
   * Provides comprehensive success handling with analytics and notifications
   */
  async handlePaymentSuccess(req, res) {
    try {
      const { transactionId, funnelId, stepId } = req.body;
      const userId = req.user?.id;
      
      if (!transactionId) {
        return res.status(400).json({
          message: 'Transaction ID is required',
          code: 'MISSING_TRANSACTION_ID'
        });
      }
      
      // Retrieve the transaction
      const transaction = await PaymentTransaction.findById(transactionId)
        .populate('user', 'name email')
        .populate('paymentMethod', 'type card');
      
      if (!transaction) {
        return res.status(404).json({
          message: 'Transaction not found',
          code: 'TRANSACTION_NOT_FOUND'
        });
      }
      
      // Verify transaction belongs to user (if authenticated)
      if (userId && transaction.user._id.toString() !== userId) {
        return res.status(403).json({
          message: 'Access denied to transaction',
          code: 'TRANSACTION_ACCESS_DENIED'
        });
      }
      
      // Update transaction status if not already completed
      if (transaction.status !== 'completed') {
        transaction.status = 'completed';
        transaction.completedAt = new Date();
        
        // Add funnel context if provided
        if (funnelId || stepId) {
          transaction.metadata = {
            ...transaction.metadata,
            funnelId,
            stepId,
            completedViaFunnel: true
          };
        }
        
        await transaction.save();
      }
      
      // Prepare success response data
      const successData = {
        transactionId: transaction._id,
        amount: transaction.amount,
        currency: transaction.currency,
        paymentMethod: {
          type: transaction.paymentMethod?.type,
          last4: transaction.paymentMethod?.card?.last4,
          brand: transaction.paymentMethod?.card?.brand
        },
        completedAt: transaction.completedAt,
        customer: {
          name: transaction.user.name,
          email: transaction.user.email
        },
        items: transaction.items || [],
        receiptUrl: transaction.gatewayResponse?.charges?.data?.[0]?.receipt_url
      };
      
      // Track analytics for funnel conversion
      if (funnelId) {
        await this.trackFunnelConversion({
          funnelId,
          stepId,
          transactionId: transaction._id,
          userId: transaction.user._id,
          amount: transaction.amount,
          currency: transaction.currency
        });
      }
      
      // Send success notification (email, SMS, etc.)
      await this.sendPaymentSuccessNotification(transaction, funnelId);
      
      res.status(200).json({
        success: true,
        message: 'Payment completed successfully',
        data: successData,
        nextSteps: {
          accessGranted: true,
          redirectUrl: funnelId ? `/funnel/${funnelId}/success` : '/dashboard',
          downloadLinks: transaction.items
            .filter(item => item.type === 'digital_product')
            .map(item => ({ name: item.name, downloadUrl: item.downloadUrl }))
        }
      });
      
    } catch (error) {
      PaymentErrorHandler.logPaymentError(error, {
        transactionId: req.body.transactionId,
        funnelId: req.body.funnelId,
        operation: 'handlePaymentSuccess'
      });
      
      res.status(500).json({
        message: 'Error processing payment success',
        code: 'PAYMENT_SUCCESS_HANDLER_ERROR'
      });
    }
  },

  /**
   * Handle payment failure for funnel transactions
   * Provides comprehensive failure handling with recovery options
   */
  async handlePaymentFailure(req, res) {
    try {
      const { transactionId, funnelId, stepId, errorCode, errorMessage } = req.body;
      const userId = req.user?.id;
      
      if (!transactionId) {
        return res.status(400).json({
          message: 'Transaction ID is required',
          code: 'MISSING_TRANSACTION_ID'
        });
      }
      
      // Retrieve the transaction
      const transaction = await PaymentTransaction.findById(transactionId)
        .populate('user', 'name email')
        .populate('paymentMethod', 'type card');
      
      if (!transaction) {
        return res.status(404).json({
          message: 'Transaction not found',
          code: 'TRANSACTION_NOT_FOUND'
        });
      }
      
      // Verify transaction belongs to user (if authenticated)
      if (userId && transaction.user._id.toString() !== userId) {
        return res.status(403).json({
          message: 'Access denied to transaction',
          code: 'TRANSACTION_ACCESS_DENIED'
        });
      }
      
      // Update transaction status
      transaction.status = 'failed';
      transaction.failedAt = new Date();
      transaction.failureReason = errorMessage || 'Payment processing failed';
      
      // Add funnel context and error details
      transaction.metadata = {
        ...transaction.metadata,
        funnelId,
        stepId,
        failedViaFunnel: true,
        errorCode,
        errorMessage
      };
      
      await transaction.save();
      
      // Analyze failure reason and provide recovery options
      const recoveryOptions = await this.generateRecoveryOptions(transaction, errorCode);
      
      // Track analytics for funnel abandonment
      if (funnelId) {
        await this.trackFunnelAbandonment({
          funnelId,
          stepId,
          transactionId: transaction._id,
          userId: transaction.user._id,
          failureReason: errorCode || 'unknown',
          amount: transaction.amount
        });
      }
      
      // Send failure notification with recovery options
      await this.sendPaymentFailureNotification(transaction, recoveryOptions, funnelId);
      
      res.status(200).json({
        success: false,
        message: 'Payment failed',
        error: {
          code: errorCode || 'PAYMENT_FAILED',
          message: errorMessage || 'Payment processing failed',
          transactionId: transaction._id
        },
        recoveryOptions,
        retryOptions: {
          canRetry: recoveryOptions.allowRetry,
          retryUrl: funnelId ? `/funnel/${funnelId}/checkout?retry=${transactionId}` : '/checkout',
          alternativePaymentMethods: recoveryOptions.alternativePaymentMethods
        }
      });
      
    } catch (error) {
      PaymentErrorHandler.logPaymentError(error, {
        transactionId: req.body.transactionId,
        funnelId: req.body.funnelId,
        operation: 'handlePaymentFailure'
      });
      
      res.status(500).json({
        message: 'Error processing payment failure',
        code: 'PAYMENT_FAILURE_HANDLER_ERROR'
      });
    }
  },

  /**
   * Generate recovery options based on payment failure reason
   */
  async generateRecoveryOptions(transaction, errorCode) {
    const baseOptions = {
      allowRetry: true,
      alternativePaymentMethods: [],
      suggestedActions: [],
      contactSupport: false
    };
    
    switch (errorCode) {
      case 'card_declined':
      case 'CARD_DECLINED':
        return {
          ...baseOptions,
          suggestedActions: [
            'Try a different payment method',
            'Contact your bank to authorize the transaction',
            'Check if your card has sufficient funds'
          ],
          alternativePaymentMethods: ['paypal', 'bank_transfer']
        };
        
      case 'insufficient_funds':
      case 'INSUFFICIENT_FUNDS':
        return {
          ...baseOptions,
          suggestedActions: [
            'Check your account balance',
            'Use a different payment method',
            'Try again later when funds are available'
          ],
          alternativePaymentMethods: ['paypal', 'bank_transfer', 'installments']
        };
        
      case 'expired_card':
      case 'EXPIRED_CARD':
        return {
          ...baseOptions,
          suggestedActions: [
            'Update your card information',
            'Use a different payment method'
          ],
          alternativePaymentMethods: ['paypal', 'bank_transfer']
        };
        
      case 'processing_error':
      case 'PROCESSING_ERROR':
        return {
          ...baseOptions,
          suggestedActions: [
            'Try again in a few minutes',
            'Use a different payment method if the issue persists'
          ],
          alternativePaymentMethods: ['paypal']
        };
        
      default:
        return {
          ...baseOptions,
          suggestedActions: [
            'Try again with the same payment method',
            'Use a different payment method',
            'Contact support if the issue persists'
          ],
          alternativePaymentMethods: ['paypal', 'bank_transfer'],
          contactSupport: true
        };
    }
  },

  /**
   * Enhanced funnel conversion tracking with comprehensive analytics
   */
  async trackFunnelConversion(data) {
    try {
      const conversionData = {
        event: 'payment_success',
        funnelId: data.funnelId,
        stepId: data.stepId,
        transactionId: data.transactionId,
        userId: data.userId,
        revenue: data.amount,
        currency: data.currency,
        paymentMethod: data.paymentMethod || 'unknown',
        timestamp: new Date(),
        sessionId: data.sessionId,
        userAgent: data.userAgent,
        referrer: data.referrer,
        conversionTime: data.conversionTime, // Time from funnel entry to conversion
        previousAttempts: data.previousAttempts || 0
      };
      
      // Log detailed conversion data
      console.log('Funnel Conversion Tracked:', conversionData);
      
      // Store conversion data for analytics
      await this.storeFunnelAnalytics({
        type: 'conversion',
        ...conversionData
      });
      
      // Update funnel performance metrics
      await this.updateFunnelMetrics(data.funnelId, data.stepId, 'conversion', data.amount);
      
      // Track payment method performance
      await this.trackPaymentMethodPerformance({
        paymentMethod: data.paymentMethod,
        funnelId: data.funnelId,
        success: true,
        amount: data.amount,
        currency: data.currency
      });
      
      // TODO: Integrate with external analytics services
      // await analyticsService.track('funnel_conversion', conversionData);
      // await googleAnalytics.trackEcommerce(conversionData);
      // await mixpanel.track('Funnel Conversion', conversionData);
      
    } catch (error) {
      console.error('Error tracking funnel conversion:', error);
    }
  },

  /**
   * Enhanced funnel abandonment tracking with detailed analytics
   */
  async trackFunnelAbandonment(data) {
    try {
      const abandonmentData = {
        event: 'payment_failed',
        funnelId: data.funnelId,
        stepId: data.stepId,
        transactionId: data.transactionId,
        userId: data.userId,
        failureReason: data.failureReason,
        lostRevenue: data.amount,
        currency: data.currency || 'USD',
        paymentMethod: data.paymentMethod || 'unknown',
        timestamp: new Date(),
        sessionId: data.sessionId,
        userAgent: data.userAgent,
        timeOnStep: data.timeOnStep, // Time spent on payment step
        attemptNumber: data.attemptNumber || 1,
        errorCode: data.errorCode,
        recoveryOffered: data.recoveryOffered || false
      };
      
      // Log detailed abandonment data
      console.log('Funnel Abandonment Tracked:', abandonmentData);
      
      // Store abandonment data for analytics
      await this.storeFunnelAnalytics({
        type: 'abandonment',
        ...abandonmentData
      });
      
      // Update funnel performance metrics
      await this.updateFunnelMetrics(data.funnelId, data.stepId, 'abandonment', data.amount);
      
      // Track payment method performance
      await this.trackPaymentMethodPerformance({
        paymentMethod: data.paymentMethod,
        funnelId: data.funnelId,
        success: false,
        failureReason: data.failureReason,
        amount: data.amount,
        currency: data.currency
      });
      
      // TODO: Integrate with external analytics services
      // await analyticsService.track('funnel_abandonment', abandonmentData);
      // await googleAnalytics.trackEvent('Funnel', 'Abandonment', data.failureReason);
      
    } catch (error) {
      console.error('Error tracking funnel abandonment:', error);
    }
  },

  /**
   * Store funnel analytics data for reporting
   */
  async storeFunnelAnalytics(data) {
    try {
      // TODO: Store in dedicated analytics collection/table
      // This would typically go to a time-series database or analytics service
      console.log('Storing Funnel Analytics:', {
        collection: 'funnel_analytics',
        data: {
          ...data,
          createdAt: new Date(),
          processed: false
        }
      });
      
      // Example implementation:
      // await FunnelAnalytics.create(data);
      
    } catch (error) {
      console.error('Error storing funnel analytics:', error);
    }
  },

  /**
   * Update funnel performance metrics
   */
  async updateFunnelMetrics(funnelId, stepId, eventType, amount = 0) {
    try {
      const metricsUpdate = {
        funnelId,
        stepId,
        eventType,
        amount,
        timestamp: new Date()
      };
      
      console.log('Updating Funnel Metrics:', metricsUpdate);
      
      // TODO: Update funnel performance metrics in database
      // This would update conversion rates, revenue, abandonment rates, etc.
      // await FunnelMetrics.updateMetrics(funnelId, stepId, eventType, amount);
      
    } catch (error) {
      console.error('Error updating funnel metrics:', error);
    }
  },

  /**
   * Track payment method performance across funnels
   */
  async trackPaymentMethodPerformance(data) {
    try {
      const performanceData = {
        paymentMethod: data.paymentMethod,
        funnelId: data.funnelId,
        success: data.success,
        amount: data.amount || 0,
        currency: data.currency || 'USD',
        failureReason: data.failureReason,
        timestamp: new Date()
      };
      
      console.log('Tracking Payment Method Performance:', performanceData);
      
      // TODO: Store payment method performance data
      // await PaymentMethodAnalytics.track(performanceData);
      
    } catch (error) {
      console.error('Error tracking payment method performance:', error);
    }
  },

  /**
   * Get funnel conversion analytics
   */
  async getFunnelConversionAnalytics(req, res) {
    try {
      const { funnelId, stepId, dateRange, groupBy } = req.query;
      
      // TODO: Implement analytics retrieval from database
      const analyticsData = {
        funnelId,
        stepId,
        dateRange: dateRange || 'last_30_days',
        metrics: {
          totalVisitors: 1250,
          totalConversions: 187,
          conversionRate: 14.96,
          totalRevenue: 18650.00,
          averageOrderValue: 99.73,
          abandonmentRate: 85.04,
          topFailureReasons: [
            { reason: 'card_declined', count: 45, percentage: 42.1 },
            { reason: 'insufficient_funds', count: 28, percentage: 26.2 },
            { reason: 'expired_card', count: 18, percentage: 16.8 }
          ],
          paymentMethodPerformance: [
            { method: 'card', conversions: 142, conversionRate: 15.8, revenue: 14180 },
            { method: 'paypal', conversions: 35, conversionRate: 12.3, revenue: 3495 },
            { method: 'bank_transfer', conversions: 10, conversionRate: 8.9, revenue: 975 }
          ],
          conversionsByStep: [
            { stepId: 'step_1', visitors: 1250, conversions: 875, rate: 70.0 },
            { stepId: 'step_2', visitors: 875, conversions: 425, rate: 48.6 },
            { stepId: 'step_3', visitors: 425, conversions: 187, rate: 44.0 }
          ]
        },
        trends: {
          daily: [], // Daily conversion data
          weekly: [], // Weekly conversion data
          monthly: [] // Monthly conversion data
        }
      };
      
      res.json({
        success: true,
        data: analyticsData
      });
      
    } catch (error) {
      console.error('Error getting funnel conversion analytics:', error);
      res.status(500).json({
        message: 'Error retrieving funnel analytics',
        code: 'ANALYTICS_RETRIEVAL_ERROR'
      });
    }
  },

  /**
   * Get payment abandonment analytics
   */
  async getPaymentAbandonmentAnalytics(req, res) {
    try {
      const { funnelId, dateRange } = req.query;
      
      // TODO: Implement abandonment analytics retrieval
      const abandonmentData = {
        funnelId,
        dateRange: dateRange || 'last_30_days',
        metrics: {
          totalAbandonment: 1063,
          abandonmentRate: 85.04,
          lostRevenue: 106300.00,
          averageLostValue: 100.00,
          recoveryRate: 12.5, // Percentage who returned and completed
          topAbandonmentReasons: [
            { reason: 'card_declined', count: 447, percentage: 42.1, lostRevenue: 44700 },
            { reason: 'insufficient_funds', count: 278, percentage: 26.2, lostRevenue: 27800 },
            { reason: 'expired_card', count: 179, percentage: 16.8, lostRevenue: 17900 },
            { reason: 'processing_error', count: 106, percentage: 10.0, lostRevenue: 10600 },
            { reason: 'user_cancelled', count: 53, percentage: 4.9, lostRevenue: 5300 }
          ],
          abandonmentByPaymentMethod: [
            { method: 'card', abandonments: 758, rate: 84.2, lostRevenue: 75800 },
            { method: 'paypal', abandonments: 249, rate: 87.7, lostRevenue: 24900 },
            { method: 'bank_transfer', abandonments: 56, rate: 91.1, lostRevenue: 5600 }
          ],
          timeToAbandonment: {
            under_30_seconds: 234,
            under_1_minute: 445,
            under_5_minutes: 298,
            over_5_minutes: 86
          }
        },
        recoveryOpportunities: {
          retryEligible: 825,
          emailRecoveryEligible: 756,
          alternativePaymentEligible: 623,
          estimatedRecoverableRevenue: 52650.00
        }
      };
      
      res.json({
        success: true,
        data: abandonmentData
      });
      
    } catch (error) {
      console.error('Error getting payment abandonment analytics:', error);
      res.status(500).json({
        message: 'Error retrieving abandonment analytics',
        code: 'ABANDONMENT_ANALYTICS_ERROR'
      });
    }
  },

  /**
   * Get payment method performance analytics
   */
  async getPaymentMethodAnalytics(req, res) {
    try {
      const { funnelId, dateRange } = req.query;
      
      // TODO: Implement payment method analytics retrieval
      const methodAnalytics = {
        funnelId,
        dateRange: dateRange || 'last_30_days',
        paymentMethods: [
          {
            method: 'card',
            totalAttempts: 900,
            successfulPayments: 142,
            failedPayments: 758,
            conversionRate: 15.78,
            totalRevenue: 14180.00,
            averageOrderValue: 99.86,
            topFailureReasons: [
              { reason: 'card_declined', count: 320 },
              { reason: 'insufficient_funds', count: 198 },
              { reason: 'expired_card', count: 145 }
            ],
            processingTime: {
              average: 2.3, // seconds
              p95: 4.1,
              p99: 8.7
            }
          },
          {
            method: 'paypal',
            totalAttempts: 284,
            successfulPayments: 35,
            failedPayments: 249,
            conversionRate: 12.32,
            totalRevenue: 3495.00,
            averageOrderValue: 99.86,
            topFailureReasons: [
              { reason: 'paypal_declined', count: 89 },
              { reason: 'insufficient_funds', count: 67 },
              { reason: 'account_limited', count: 45 }
            ],
            processingTime: {
              average: 5.7,
              p95: 12.3,
              p99: 25.1
            }
          },
          {
            method: 'bank_transfer',
            totalAttempts: 66,
            successfulPayments: 10,
            failedPayments: 56,
            conversionRate: 15.15,
            totalRevenue: 975.00,
            averageOrderValue: 97.50,
            topFailureReasons: [
              { reason: 'bank_declined', count: 23 },
              { reason: 'insufficient_funds', count: 18 },
              { reason: 'processing_error', count: 15 }
            ],
            processingTime: {
              average: 45.2,
              p95: 120.5,
              p99: 300.0
            }
          }
        ],
        recommendations: [
          {
            type: 'optimization',
            message: 'Card payments have the highest conversion rate. Consider promoting card payments.',
            impact: 'high'
          },
          {
            type: 'recovery',
            message: 'High card decline rate detected. Implement retry logic with different payment methods.',
            impact: 'medium'
          },
          {
            type: 'user_experience',
            message: 'PayPal processing time is high. Consider optimizing PayPal integration.',
            impact: 'medium'
          }
        ]
      };
      
      res.json({
        success: true,
        data: methodAnalytics
      });
      
    } catch (error) {
      console.error('Error getting payment method analytics:', error);
      res.status(500).json({
        message: 'Error retrieving payment method analytics',
        code: 'PAYMENT_METHOD_ANALYTICS_ERROR'
      });
    }
  },

  /**
   * Get revenue attribution analytics for funnels
   */
  async getRevenueAttributionAnalytics(req, res) {
    try {
      const { funnelId, dateRange, attributionModel } = req.query;
      
      // TODO: Implement revenue attribution analytics
      const attributionData = {
        funnelId,
        dateRange: dateRange || 'last_30_days',
        attributionModel: attributionModel || 'last_click',
        totalRevenue: 18650.00,
        attribution: {
          channels: [
            { channel: 'organic_search', revenue: 7460.00, percentage: 40.0, conversions: 75 },
            { channel: 'paid_search', revenue: 5595.00, percentage: 30.0, conversions: 56 },
            { channel: 'social_media', revenue: 2798.00, percentage: 15.0, conversions: 28 },
            { channel: 'email_marketing', revenue: 1865.00, percentage: 10.0, conversions: 19 },
            { channel: 'direct', revenue: 932.50, percentage: 5.0, conversions: 9 }
          ],
          campaigns: [
            { campaign: 'summer_sale_2024', revenue: 4662.50, conversions: 47 },
            { campaign: 'google_ads_course_promo', revenue: 3730.00, conversions: 37 },
            { campaign: 'facebook_retargeting', revenue: 2798.00, conversions: 28 }
          ],
          funnelSteps: [
            { stepId: 'landing_page', attributedRevenue: 18650.00, influence: 100.0 },
            { stepId: 'product_details', attributedRevenue: 16785.00, influence: 90.0 },
            { stepId: 'checkout', attributedRevenue: 18650.00, influence: 100.0 }
          ]
        },
        customerJourney: {
          averageTouchpoints: 3.2,
          averageTimeToConversion: '2.5 days',
          topConversionPaths: [
            { path: 'organic_search → email → checkout', conversions: 23, revenue: 2300 },
            { path: 'paid_search → checkout', conversions: 19, revenue: 1900 },
            { path: 'social_media → organic_search → checkout', conversions: 15, revenue: 1500 }
          ]
        },
        insights: [
          {
            type: 'high_performer',
            message: 'Organic search drives 40% of revenue with highest conversion rate',
            recommendation: 'Invest more in SEO and content marketing'
          },
          {
            type: 'optimization',
            message: 'Social media has good reach but lower conversion rate',
            recommendation: 'Optimize social media landing pages and targeting'
          }
        ]
      };
      
      res.json({
        success: true,
        data: attributionData
      });
      
    } catch (error) {
      console.error('Error getting revenue attribution analytics:', error);
      res.status(500).json({
        message: 'Error retrieving revenue attribution analytics',
        code: 'REVENUE_ATTRIBUTION_ERROR'
      });
    }
  },

  /**
   * Send payment success notification
   */
  async sendPaymentSuccessNotification(transaction, funnelId) {
    try {
      // TODO: Integrate with notification service (email, SMS, push notifications)
      console.log('Payment Success Notification:', {
        to: transaction.user.email,
        subject: 'Payment Confirmation',
        transactionId: transaction._id,
        amount: transaction.amount,
        currency: transaction.currency,
        funnelId
      });
      
      // await notificationService.sendPaymentSuccess({
      //   email: transaction.user.email,
      //   transactionId: transaction._id,
      //   amount: transaction.amount,
      //   currency: transaction.currency
      // });
    } catch (error) {
      console.error('Error sending payment success notification:', error);
    }
  },

  /**
   * Send payment failure notification with recovery options
   */
  async sendPaymentFailureNotification(transaction, recoveryOptions, funnelId) {
    try {
      // TODO: Integrate with notification service
      console.log('Payment Failure Notification:', {
        to: transaction.user.email,
        subject: 'Payment Failed - Recovery Options Available',
        transactionId: transaction._id,
        failureReason: transaction.failureReason,
        recoveryOptions,
        funnelId
      });
      
      // await notificationService.sendPaymentFailure({
      //   email: transaction.user.email,
      //   transactionId: transaction._id,
      //   failureReason: transaction.failureReason,
      //   recoveryOptions
      // });
    } catch (error) {
      console.error('Error sending payment failure notification:', error);
    }
  },

  /**
   * Process payment through Fawry gateway
   */
  async processFawryPayment(req, res) {
    try {
      const { amount, currency = 'EGP', description, customerMobile, customerEmail, customerName } = req.body;
      const userId = req.user.id;

      // Validate required fields
      if (!amount || !customerMobile) {
        return res.status(400).json({
          message: 'Amount and customer mobile are required',
          code: 'MISSING_REQUIRED_FIELDS'
        });
      }

      // Create transaction record
      const transaction = new PaymentTransaction({
        user: userId,
        amount,
        currency,
        status: 'pending',
        paymentGateway: 'fawry',
        description,
        metadata: {
          customerMobile,
          customerEmail,
          customerName
        }
      });

      await transaction.save();

      // Initialize Fawry service
      const FawryService = require('../services/fawry.service');
      const fawryService = new FawryService();

      // Create Fawry payment request
      const paymentRequest = await fawryService.createPaymentRequest({
        merchantRefNum: transaction._id.toString(),
        customerMobile,
        customerEmail,
        customerName,
        amount,
        currency,
        description,
        paymentExpiry: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
      });

      if (!paymentRequest.success) {
        transaction.status = 'failed';
        transaction.gatewayResponse = { error: paymentRequest.error };
        await transaction.save();

        return res.status(400).json({
          message: 'Failed to create Fawry payment request',
          error: paymentRequest.error
        });
      }

      // Update transaction with Fawry reference
      transaction.gatewayTransactionId = paymentRequest.referenceNumber;
      transaction.gatewayResponse = paymentRequest;
      await transaction.save();

      res.status(200).json({
        success: true,
        message: 'Fawry payment request created successfully',
        transaction,
        referenceNumber: paymentRequest.referenceNumber,
        paymentCode: paymentRequest.paymentCode
      });

    } catch (error) {
      console.error('Error processing Fawry payment:', error);
      res.status(500).json({
        message: 'Internal server error during Fawry payment processing',
        code: 'FAWRY_PAYMENT_ERROR'
      });
    }
  },

  /**
   * Get Fawry payment status
   */
  async getFawryPaymentStatus(req, res) {
    try {
      const { referenceNumber } = req.params;
      const userId = req.user.id;

      // Find transaction by reference number and user
      const transaction = await PaymentTransaction.findOne({
        gatewayTransactionId: referenceNumber,
        user: userId,
        paymentGateway: 'fawry'
      });

      if (!transaction) {
        return res.status(404).json({
          message: 'Transaction not found',
          code: 'TRANSACTION_NOT_FOUND'
        });
      }

      // Initialize Fawry service
      const FawryService = require('../services/fawry.service');
      const fawryService = new FawryService();

      // Check payment status
      const statusResult = await fawryService.checkPaymentStatus(referenceNumber);

      if (!statusResult.success) {
        return res.status(400).json({
          message: 'Failed to check Fawry payment status',
          error: statusResult.error
        });
      }

      // Update transaction status if needed
      if (statusResult.status !== transaction.status) {
        transaction.status = statusResult.status;
        transaction.gatewayResponse = { ...transaction.gatewayResponse, statusCheck: statusResult };
        await transaction.save();
      }

      res.status(200).json({
        success: true,
        transaction,
        paymentStatus: statusResult
      });

    } catch (error) {
      console.error('Error checking Fawry payment status:', error);
      res.status(500).json({
        message: 'Internal server error during Fawry status check',
        code: 'FAWRY_STATUS_ERROR'
      });
    }
  },

  /**
   * Handle Fawry webhook notifications
   */
  async handleFawryWebhook(req, res) {
    try {
      const FawryService = require('../services/fawry.service');
      const fawryService = new FawryService();

      // Validate webhook signature
      const isValid = fawryService.validateWebhook(req.body, req.headers);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid webhook signature' });
      }

      // Process webhook
      const result = await fawryService.processWebhook(req.body);
      
      if (result.success && result.transaction) {
        // Update transaction in database
        const transaction = await PaymentTransaction.findOne({
          gatewayTransactionId: result.transaction.referenceNumber
        });

        if (transaction) {
          transaction.status = result.transaction.status;
          transaction.gatewayResponse = { ...transaction.gatewayResponse, webhook: req.body };
          await transaction.save();
        }
      }

      res.status(200).json({ received: true });

    } catch (error) {
      console.error('Error handling Fawry webhook:', error);
      res.status(500).json({ message: 'Webhook processing failed' });
    }
  },

  /**
   * Process payment through Paymob gateway
   */
  async processPaymobPayment(req, res) {
    try {
      const { amount, currency = 'EGP', description, paymentMethod, customerData } = req.body;
      const userId = req.user.id;

      // Validate required fields
      if (!amount || !paymentMethod) {
        return res.status(400).json({
          message: 'Amount and payment method are required',
          code: 'MISSING_REQUIRED_FIELDS'
        });
      }

      // Create transaction record
      const transaction = new PaymentTransaction({
        user: userId,
        amount,
        currency,
        status: 'pending',
        paymentGateway: 'paymob',
        description,
        metadata: {
          paymentMethod,
          customerData
        }
      });

      await transaction.save();

      // Initialize Paymob service
      const PaymobService = require('../services/paymob.service');
      const paymobService = new PaymobService();

      // Authenticate with Paymob
      const authResult = await paymobService.authenticate();
      if (!authResult.success) {
        transaction.status = 'failed';
        transaction.gatewayResponse = { error: 'Authentication failed' };
        await transaction.save();

        return res.status(400).json({
          message: 'Failed to authenticate with Paymob',
          error: authResult.error
        });
      }

      // Create order
      const orderResult = await paymobService.createOrder({
        merchantOrderId: transaction._id.toString(),
        amount,
        currency,
        description
      });

      if (!orderResult.success) {
        transaction.status = 'failed';
        transaction.gatewayResponse = { error: orderResult.error };
        await transaction.save();

        return res.status(400).json({
          message: 'Failed to create Paymob order',
          error: orderResult.error
        });
      }

      // Create payment key
      const paymentKeyResult = await paymobService.createPaymentKey({
        orderId: orderResult.orderId,
        amount,
        currency,
        customerData
      });

      if (!paymentKeyResult.success) {
        transaction.status = 'failed';
        transaction.gatewayResponse = { error: paymentKeyResult.error };
        await transaction.save();

        return res.status(400).json({
          message: 'Failed to create Paymob payment key',
          error: paymentKeyResult.error
        });
      }

      // Update transaction with Paymob order ID
      transaction.gatewayTransactionId = orderResult.orderId;
      transaction.gatewayResponse = {
        orderId: orderResult.orderId,
        paymentKey: paymentKeyResult.paymentKey
      };
      await transaction.save();

      res.status(200).json({
        success: true,
        message: 'Paymob payment initialized successfully',
        transaction,
        orderId: orderResult.orderId,
        paymentKey: paymentKeyResult.paymentKey,
        iframeUrl: `https://accept.paymobsolutions.com/api/acceptance/iframes/${process.env.PAYMOB_IFRAME_ID}?payment_token=${paymentKeyResult.paymentKey}`
      });

    } catch (error) {
      console.error('Error processing Paymob payment:', error);
      res.status(500).json({
        message: 'Internal server error during Paymob payment processing',
        code: 'PAYMOB_PAYMENT_ERROR'
      });
    }
  },

  /**
   * Get Paymob payment status
   */
  async getPaymobPaymentStatus(req, res) {
    try {
      const { transactionId } = req.params;
      const userId = req.user.id;

      // Find transaction by ID and user
      const transaction = await PaymentTransaction.findOne({
        gatewayTransactionId: transactionId,
        user: userId,
        paymentGateway: 'paymob'
      });

      if (!transaction) {
        return res.status(404).json({
          message: 'Transaction not found',
          code: 'TRANSACTION_NOT_FOUND'
        });
      }

      // Initialize Paymob service
      const PaymobService = require('../services/paymob.service');
      const paymobService = new PaymobService();

      // Check transaction status
      const statusResult = await paymobService.checkTransactionStatus(transactionId);

      if (!statusResult.success) {
        return res.status(400).json({
          message: 'Failed to check Paymob transaction status',
          error: statusResult.error
        });
      }

      // Update transaction status if needed
      if (statusResult.status !== transaction.status) {
        transaction.status = statusResult.status;
        transaction.gatewayResponse = { ...transaction.gatewayResponse, statusCheck: statusResult };
        await transaction.save();
      }

      res.status(200).json({
        success: true,
        transaction,
        paymentStatus: statusResult
      });

    } catch (error) {
      console.error('Error checking Paymob payment status:', error);
      res.status(500).json({
        message: 'Internal server error during Paymob status check',
        code: 'PAYMOB_STATUS_ERROR'
      });
    }
  },

  /**
   * Handle Paymob webhook notifications
   */
  async handlePaymobWebhook(req, res) {
    try {
      const PaymobService = require('../services/paymob.service');
      const paymobService = new PaymobService();

      // Validate webhook
      const isValid = paymobService.validateWebhook(req.body, req.query);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid webhook data' });
      }

      // Process webhook
      const result = await paymobService.processWebhook(req.body);
      
      if (result.success && result.transaction) {
        // Update transaction in database
        const transaction = await PaymentTransaction.findOne({
          gatewayTransactionId: result.transaction.orderId
        });

        if (transaction) {
          transaction.status = result.transaction.status;
          transaction.gatewayResponse = { ...transaction.gatewayResponse, webhook: req.body };
          await transaction.save();
        }
      }

      res.status(200).json({ received: true });

    } catch (error) {
      console.error('Error handling Paymob webhook:', error);
      res.status(500).json({ message: 'Webhook processing failed' });
    }
  }
};

module.exports = paymentController;
