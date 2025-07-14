/**
 * Enhanced Stripe Service
 * Handles Stripe payment processing, Connect marketplace payments, and webhooks
 */

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const config = require('../config/config');
const { PaymentTransaction, PaymentMethod } = require('../models/payment.model');
const MarketplaceVendor = require('../models/marketplaceVendor.model');

class StripeService {
  constructor() {
    this.stripe = stripe;
  }

  /**
   * Create a payment intent with 3D Secure support
   * @param {Object} params - Payment parameters
   * @returns {Promise<Object>} - Payment intent
   */
  async createPaymentIntent({
    amount,
    currency = 'USD',
    paymentMethodId,
    customerId,
    metadata = {},
    automaticPaymentMethods = true,
    confirmationMethod = 'automatic'
  }) {
    try {
      const paymentIntentData = {
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency.toLowerCase(),
        metadata,
        confirmation_method: confirmationMethod
      };

      // Add customer if provided
      if (customerId) {
        paymentIntentData.customer = customerId;
      }

      // Add payment method if provided
      if (paymentMethodId) {
        paymentIntentData.payment_method = paymentMethodId;
      }

      // Enable automatic payment methods
      if (automaticPaymentMethods) {
        paymentIntentData.automatic_payment_methods = {
          enabled: true
        };
      }

      const paymentIntent = await this.stripe.paymentIntents.create(paymentIntentData);
      
      return {
        success: true,
        paymentIntent,
        clientSecret: paymentIntent.client_secret
      };
    } catch (error) {
      console.error('Error creating payment intent:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Confirm a payment intent
   * @param {String} paymentIntentId - Payment intent ID
   * @param {Object} params - Confirmation parameters
   * @returns {Promise<Object>} - Confirmation result
   */
  async confirmPaymentIntent(paymentIntentId, params = {}) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.confirm(
        paymentIntentId,
        params
      );
      
      return {
        success: true,
        paymentIntent
      };
    } catch (error) {
      console.error('Error confirming payment intent:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create or retrieve a Stripe customer
   * @param {Object} customerData - Customer information
   * @returns {Promise<Object>} - Stripe customer
   */
  async createOrRetrieveCustomer({ email, name, userId, metadata = {} }) {
    try {
      // Try to find existing customer by metadata
      const existingCustomers = await this.stripe.customers.list({
        email,
        limit: 1
      });

      if (existingCustomers.data.length > 0) {
        return {
          success: true,
          customer: existingCustomers.data[0],
          isNew: false
        };
      }

      // Create new customer
      const customer = await this.stripe.customers.create({
        email,
        name,
        metadata: {
          userId: userId.toString(),
          ...metadata
        }
      });

      return {
        success: true,
        customer,
        isNew: true
      };
    } catch (error) {
      console.error('Error creating/retrieving customer:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create a payment method
   * @param {Object} params - Payment method parameters
   * @returns {Promise<Object>} - Payment method result
   */
  async createPaymentMethod(params) {
    try {
      const paymentMethod = await this.stripe.paymentMethods.create(params);
      
      return {
        success: true,
        paymentMethod
      };
    } catch (error) {
      console.error('Error creating payment method:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Attach payment method to customer
   * @param {String} paymentMethodId - Payment method ID
   * @param {String} customerId - Customer ID
   * @returns {Promise<Object>} - Attachment result
   */
  async attachPaymentMethod(paymentMethodId, customerId) {
    try {
      const paymentMethod = await this.stripe.paymentMethods.attach(
        paymentMethodId,
        { customer: customerId }
      );
      
      return {
        success: true,
        paymentMethod
      };
    } catch (error) {
      console.error('Error attaching payment method:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create a subscription
   * @param {Object} params - Subscription parameters
   * @returns {Promise<Object>} - Subscription result
   */
  async createSubscription({
    customerId,
    priceId,
    paymentMethodId,
    metadata = {},
    trialPeriodDays = null
  }) {
    try {
      const subscriptionData = {
        customer: customerId,
        items: [{ price: priceId }],
        payment_behavior: 'default_incomplete',
        payment_settings: {
          save_default_payment_method: 'on_subscription'
        },
        expand: ['latest_invoice.payment_intent'],
        metadata
      };

      if (paymentMethodId) {
        subscriptionData.default_payment_method = paymentMethodId;
      }

      if (trialPeriodDays) {
        subscriptionData.trial_period_days = trialPeriodDays;
      }

      const subscription = await this.stripe.subscriptions.create(subscriptionData);
      
      return {
        success: true,
        subscription,
        clientSecret: subscription.latest_invoice.payment_intent?.client_secret
      };
    } catch (error) {
      console.error('Error creating subscription:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create a Connect account for marketplace vendors
   * @param {Object} vendorData - Vendor information
   * @returns {Promise<Object>} - Connect account result
   */
  async createConnectAccount(vendorData) {
    try {
      const account = await this.stripe.accounts.create({
        type: 'express',
        country: vendorData.country || 'US',
        email: vendorData.email,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true }
        },
        business_type: vendorData.businessType || 'individual',
        metadata: {
          vendorId: vendorData.vendorId.toString(),
          userId: vendorData.userId.toString()
        }
      });

      return {
        success: true,
        account
      };
    } catch (error) {
      console.error('Error creating Connect account:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create an account link for Connect onboarding
   * @param {String} accountId - Connect account ID
   * @param {String} returnUrl - Return URL after onboarding
   * @param {String} refreshUrl - Refresh URL if link expires
   * @returns {Promise<Object>} - Account link result
   */
  async createAccountLink(accountId, returnUrl, refreshUrl) {
    try {
      const accountLink = await this.stripe.accountLinks.create({
        account: accountId,
        return_url: returnUrl,
        refresh_url: refreshUrl,
        type: 'account_onboarding'
      });

      return {
        success: true,
        accountLink
      };
    } catch (error) {
      console.error('Error creating account link:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create a transfer to a Connect account
   * @param {Object} transferData - Transfer parameters
   * @returns {Promise<Object>} - Transfer result
   */
  async createTransfer({ amount, currency = 'USD', destination, metadata = {} }) {
    try {
      const transfer = await this.stripe.transfers.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency.toLowerCase(),
        destination,
        metadata
      });

      return {
        success: true,
        transfer
      };
    } catch (error) {
      console.error('Error creating transfer:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Process a refund
   * @param {String} paymentIntentId - Payment intent ID
   * @param {Number} amount - Refund amount (optional, full refund if not provided)
   * @param {String} reason - Refund reason
   * @returns {Promise<Object>} - Refund result
   */
  async processRefund(paymentIntentId, amount = null, reason = 'requested_by_customer') {
    try {
      const refundData = {
        payment_intent: paymentIntentId,
        reason
      };

      if (amount) {
        refundData.amount = Math.round(amount * 100); // Convert to cents
      }

      const refund = await this.stripe.refunds.create(refundData);
      
      return {
        success: true,
        refund
      };
    } catch (error) {
      console.error('Error processing refund:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Verify webhook signature
   * @param {String} payload - Webhook payload
   * @param {String} signature - Webhook signature
   * @returns {Object|null} - Verified event or null
   */
  verifyWebhookSignature(payload, signature) {
    try {
      const event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        config.payment.stripe.webhookSecret
      );
      return event;
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      return null;
    }
  }

  /**
   * Handle webhook events
   * @param {Object} event - Stripe webhook event
   * @returns {Promise<Object>} - Processing result
   */
  async handleWebhookEvent(event) {
    try {
      switch (event.type) {
        case 'payment_intent.succeeded':
          return await this.handlePaymentSucceeded(event.data.object);
        
        case 'payment_intent.payment_failed':
          return await this.handlePaymentFailed(event.data.object);
        
        case 'customer.subscription.created':
        case 'customer.subscription.updated':
          return await this.handleSubscriptionUpdated(event.data.object);
        
        case 'customer.subscription.deleted':
          return await this.handleSubscriptionDeleted(event.data.object);
        
        case 'account.updated':
          return await this.handleAccountUpdated(event.data.object);
        
        default:
          console.log(`Unhandled event type: ${event.type}`);
          return { success: true, message: 'Event logged but not processed' };
      }
    } catch (error) {
      console.error('Error handling webhook event:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Handle successful payment
   * @param {Object} paymentIntent - Stripe payment intent
   * @returns {Promise<Object>} - Processing result
   */
  async handlePaymentSucceeded(paymentIntent) {
    try {
      // Update transaction status in database
      const transaction = await PaymentTransaction.findOne({
        gatewayTransactionId: paymentIntent.id
      });

      if (transaction) {
        transaction.status = 'completed';
        transaction.gatewayResponse = paymentIntent;
        await transaction.save();

        // Process marketplace revenue sharing if applicable
        if (paymentIntent.metadata.vendorId) {
          await this.processMarketplaceRevenue(transaction, paymentIntent.metadata.vendorId);
        }
      }

      return { success: true, message: 'Payment processed successfully' };
    } catch (error) {
      console.error('Error handling payment success:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Handle failed payment
   * @param {Object} paymentIntent - Stripe payment intent
   * @returns {Promise<Object>} - Processing result
   */
  async handlePaymentFailed(paymentIntent) {
    try {
      // Update transaction status in database
      const transaction = await PaymentTransaction.findOne({
        gatewayTransactionId: paymentIntent.id
      });

      if (transaction) {
        transaction.status = 'failed';
        transaction.gatewayResponse = paymentIntent;
        await transaction.save();
      }

      return { success: true, message: 'Payment failure processed' };
    } catch (error) {
      console.error('Error handling payment failure:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Process marketplace revenue sharing
   * @param {Object} transaction - Payment transaction
   * @param {String} vendorId - Vendor ID
   * @returns {Promise<void>}
   */
  async processMarketplaceRevenue(transaction, vendorId) {
    try {
      const vendor = await MarketplaceVendor.findById(vendorId);
      if (!vendor) return;

      const platformCommission = vendor.revenue.commissionRate / 100;
      const vendorEarnings = transaction.amount * (1 - platformCommission);

      // Update vendor revenue
      vendor.revenue.totalEarned += transaction.amount;
      vendor.revenue.pendingPayout += vendorEarnings;
      vendor.stats.totalSales += 1;
      vendor.stats.totalRevenue += transaction.amount;

      await vendor.save();
    } catch (error) {
      console.error('Error processing marketplace revenue:', error);
    }
  }

  /**
   * Handle subscription updates
   * @param {Object} subscription - Stripe subscription
   * @returns {Promise<Object>} - Processing result
   */
  async handleSubscriptionUpdated(subscription) {
    try {
      // Update subscription status in database
      // This would integrate with your subscription model
      console.log('Subscription updated:', subscription.id, subscription.status);
      
      return { success: true, message: 'Subscription updated' };
    } catch (error) {
      console.error('Error handling subscription update:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Handle subscription deletion
   * @param {Object} subscription - Stripe subscription
   * @returns {Promise<Object>} - Processing result
   */
  async handleSubscriptionDeleted(subscription) {
    try {
      // Handle subscription cancellation
      console.log('Subscription deleted:', subscription.id);
      
      return { success: true, message: 'Subscription deletion processed' };
    } catch (error) {
      console.error('Error handling subscription deletion:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Handle Connect account updates
   * @param {Object} account - Stripe Connect account
   * @returns {Promise<Object>} - Processing result
   */
  async handleAccountUpdated(account) {
    try {
      // Update vendor Connect account status
      if (account.metadata.vendorId) {
        const vendor = await MarketplaceVendor.findById(account.metadata.vendorId);
        if (vendor) {
          vendor.financial.stripeAccountId = account.id;
          // Update verification status based on account details_submitted
          if (account.details_submitted && account.charges_enabled) {
            vendor.verification.status = 'verified';
            vendor.verification.verifiedAt = new Date();
          }
          await vendor.save();
        }
      }
      
      return { success: true, message: 'Account update processed' };
    } catch (error) {
      console.error('Error handling account update:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new StripeService();