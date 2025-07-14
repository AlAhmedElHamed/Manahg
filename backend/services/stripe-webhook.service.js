/**
 * Stripe Webhook Service
 * Handles Stripe webhook events for payment processing
 */

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { PaymentTransaction } = require('../models/payment.model');
const { MarketplaceVendor } = require('../models/marketplaceVendor.model');
const config = require('../config/config');

/**
 * Verify Stripe webhook signature
 * @param {String} payload - Raw request body
 * @param {String} signature - Stripe signature header
 * @returns {Object|null} - Verified event or null if invalid
 */
const verifyWebhookSignature = (payload, signature) => {
  try {
    const endpointSecret = config.payment.stripe.webhookSecret;
    if (!endpointSecret) {
      console.error('Stripe webhook secret not configured');
      return null;
    }

    const event = stripe.webhooks.constructEvent(payload, signature, endpointSecret);
    return event;
  } catch (error) {
    console.error('Webhook signature verification failed:', error.message);
    return null;
  }
};

/**
 * Handle payment intent succeeded event
 * @param {Object} paymentIntent - Stripe payment intent object
 */
const handlePaymentIntentSucceeded = async (paymentIntent) => {
  try {
    const transactionId = paymentIntent.metadata?.transactionId;
    if (!transactionId) {
      console.warn('Payment intent succeeded but no transaction ID in metadata');
      return;
    }

    // Find and update the transaction
    const transaction = await PaymentTransaction.findById(transactionId);
    if (!transaction) {
      console.error(`Transaction not found: ${transactionId}`);
      return;
    }

    // Update transaction status
    transaction.status = 'completed';
    transaction.gatewayResponse = paymentIntent;
    transaction.updatedAt = new Date();
    await transaction.save();

    // Handle marketplace payments
    if (paymentIntent.metadata?.vendorId) {
      await handleMarketplacePayment(transaction, paymentIntent);
    }

    console.log(`Payment completed for transaction: ${transactionId}`);
  } catch (error) {
    console.error('Error handling payment intent succeeded:', error);
  }
};

/**
 * Handle payment intent failed event
 * @param {Object} paymentIntent - Stripe payment intent object
 */
const handlePaymentIntentFailed = async (paymentIntent) => {
  try {
    const transactionId = paymentIntent.metadata?.transactionId;
    if (!transactionId) {
      console.warn('Payment intent failed but no transaction ID in metadata');
      return;
    }

    // Find and update the transaction
    const transaction = await PaymentTransaction.findById(transactionId);
    if (!transaction) {
      console.error(`Transaction not found: ${transactionId}`);
      return;
    }

    // Update transaction status
    transaction.status = 'failed';
    transaction.gatewayResponse = paymentIntent;
    transaction.updatedAt = new Date();
    await transaction.save();

    console.log(`Payment failed for transaction: ${transactionId}`);
  } catch (error) {
    console.error('Error handling payment intent failed:', error);
  }
};

/**
 * Handle subscription created event
 * @param {Object} subscription - Stripe subscription object
 */
const handleSubscriptionCreated = async (subscription) => {
  try {
    const userId = subscription.metadata?.userId;
    if (!userId) {
      console.warn('Subscription created but no user ID in metadata');
      return;
    }

    // Create a transaction record for the subscription
    const transaction = new PaymentTransaction({
      user: userId,
      amount: subscription.items.data[0]?.price?.unit_amount || 0,
      currency: subscription.currency.toUpperCase(),
      status: subscription.status === 'active' ? 'completed' : 'processing',
      paymentType: 'subscription',
      description: `Subscription: ${subscription.items.data[0]?.price?.nickname || 'Unknown'}`,
      gatewayTransactionId: subscription.id,
      gatewayResponse: subscription,
      metadata: {
        subscriptionId: subscription.id,
        customerId: subscription.customer
      }
    });

    await transaction.save();
    console.log(`Subscription created for user: ${userId}`);
  } catch (error) {
    console.error('Error handling subscription created:', error);
  }
};

/**
 * Handle subscription updated event
 * @param {Object} subscription - Stripe subscription object
 */
const handleSubscriptionUpdated = async (subscription) => {
  try {
    // Find existing transaction for this subscription
    const transaction = await PaymentTransaction.findOne({
      gatewayTransactionId: subscription.id,
      paymentType: 'subscription'
    });

    if (transaction) {
      // Update transaction status based on subscription status
      const statusMap = {
        'active': 'completed',
        'past_due': 'processing',
        'canceled': 'failed',
        'unpaid': 'failed'
      };

      transaction.status = statusMap[subscription.status] || 'processing';
      transaction.gatewayResponse = subscription;
      transaction.updatedAt = new Date();
      await transaction.save();

      console.log(`Subscription updated: ${subscription.id}`);
    }
  } catch (error) {
    console.error('Error handling subscription updated:', error);
  }
};

/**
 * Handle Connect account updated event
 * @param {Object} account - Stripe Connect account object
 */
const handleAccountUpdated = async (account) => {
  try {
    // Find vendor by Stripe account ID
    const vendor = await MarketplaceVendor.findOne({
      'stripeAccount.accountId': account.id
    });

    if (!vendor) {
      console.warn(`Vendor not found for Stripe account: ${account.id}`);
      return;
    }

    // Update vendor's Stripe account information
    vendor.stripeAccount.chargesEnabled = account.charges_enabled;
    vendor.stripeAccount.payoutsEnabled = account.payouts_enabled;
    vendor.stripeAccount.detailsSubmitted = account.details_submitted;
    vendor.stripeAccount.accountStatus = account.charges_enabled && account.payouts_enabled ? 'active' : 'pending';
    vendor.stripeAccount.updatedAt = new Date();

    await vendor.save();
    console.log(`Vendor Stripe account updated: ${vendor._id}`);
  } catch (error) {
    console.error('Error handling account updated:', error);
  }
};

/**
 * Handle marketplace payment processing
 * @param {Object} transaction - Payment transaction
 * @param {Object} paymentIntent - Stripe payment intent
 */
const handleMarketplacePayment = async (transaction, paymentIntent) => {
  try {
    const vendorId = paymentIntent.metadata?.vendorId;
    if (!vendorId) return;

    // Find the vendor
    const vendor = await MarketplaceVendor.findById(vendorId);
    if (!vendor || !vendor.stripeAccount?.accountId) {
      console.error(`Vendor not found or no Stripe account: ${vendorId}`);
      return;
    }

    // Calculate platform fee and vendor amount
    const platformFeeRate = vendor.commissionRate || 0.1; // Default 10%
    const platformFee = Math.round(transaction.amount * platformFeeRate);
    const vendorAmount = transaction.amount - platformFee;

    // Create transfer to vendor
    const transfer = await stripe.transfers.create({
      amount: vendorAmount,
      currency: transaction.currency.toLowerCase(),
      destination: vendor.stripeAccount.accountId,
      metadata: {
        transactionId: transaction._id.toString(),
        vendorId: vendorId,
        platformFee: platformFee.toString()
      }
    });

    // Update vendor earnings
    vendor.totalEarnings += vendorAmount / 100; // Convert from cents
    vendor.pendingBalance += vendorAmount / 100;
    await vendor.save();

    console.log(`Marketplace transfer created: ${transfer.id}`);
  } catch (error) {
    console.error('Error handling marketplace payment:', error);
  }
};

/**
 * Process Stripe webhook event
 * @param {Object} event - Stripe webhook event
 */
const processWebhookEvent = async (event) => {
  try {
    console.log(`Processing Stripe webhook: ${event.type}`);

    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(event.data.object);
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;

      case 'account.updated':
        await handleAccountUpdated(event.data.object);
        break;

      case 'invoice.payment_succeeded':
        // Handle recurring subscription payments
        console.log('Invoice payment succeeded:', event.data.object.id);
        break;

      case 'invoice.payment_failed':
        // Handle failed subscription payments
        console.log('Invoice payment failed:', event.data.object.id);
        break;

      default:
        console.log(`Unhandled webhook event type: ${event.type}`);
    }
  } catch (error) {
    console.error('Error processing webhook event:', error);
    throw error;
  }
};

module.exports = {
  verifyWebhookSignature,
  processWebhookEvent,
  handlePaymentIntentSucceeded,
  handlePaymentIntentFailed,
  handleSubscriptionCreated,
  handleSubscriptionUpdated,
  handleAccountUpdated,
  handleMarketplacePayment
};