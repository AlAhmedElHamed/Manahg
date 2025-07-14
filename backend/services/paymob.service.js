/**
 * Paymob Payment Service
 * Handles Paymob payment processing for Egypt and MENA region
 * Supports credit/debit cards, mobile wallets, and installments
 */

const axios = require('axios');
const crypto = require('crypto');
const config = require('../config/config');
const { PaymentTransaction, PaymentMethod } = require('../models/payment.model');

class PaymobService {
  constructor() {
    this.apiKey = process.env.PAYMOB_API_KEY;
    this.integrationId = process.env.PAYMOB_INTEGRATION_ID;
    this.hmacSecret = process.env.PAYMOB_HMAC_SECRET;
    this.environment = process.env.PAYMOB_ENVIRONMENT || 'sandbox';
    this.baseUrl = this.environment === 'production'
      ? 'https://accept.paymob.com/api/'
      : 'https://accept.paymobsolutions.com/api/';
    this.authToken = null;
    this.tokenExpiry = null;
  }

  /**
   * Authenticate with Paymob API
   * @returns {Promise<String>} - Authentication token
   */
  async authenticate() {
    try {
      // Check if we have a valid token
      if (this.authToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
        return this.authToken;
      }

      const response = await axios.post(`${this.baseUrl}auth/tokens`, {
        api_key: this.apiKey
      }, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      if (response.data.token) {
        this.authToken = response.data.token;
        // Set token expiry to 1 hour from now
        this.tokenExpiry = new Date(Date.now() + 60 * 60 * 1000);
        return this.authToken;
      } else {
        throw new Error('Authentication failed: No token received');
      }
    } catch (error) {
      console.error('Error authenticating with Paymob:', error);
      throw new Error(`Paymob authentication failed: ${error.message}`);
    }
  }

  /**
   * Create an order with Paymob
   * @param {Object} params - Order parameters
   * @returns {Promise<Object>} - Order creation result
   */
  async createOrder({
    amount,
    currency = 'EGP',
    merchantOrderId,
    items = [],
    deliveryNeeded = false,
    metadata = {}
  }) {
    try {
      const token = await this.authenticate();
      
      // Convert amount to cents
      const amountInCents = Math.round(amount * 100);

      const orderData = {
        auth_token: token,
        delivery_needed: deliveryNeeded,
        amount_cents: amountInCents,
        currency,
        merchant_order_id: merchantOrderId,
        items: items.length > 0 ? items : [{
          name: 'Course Payment',
          amount_cents: amountInCents,
          description: 'Online course payment',
          quantity: 1
        }]
      };

      const response = await axios.post(`${this.baseUrl}ecommerce/orders`, orderData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      if (response.data.id) {
        return {
          success: true,
          orderId: response.data.id,
          data: response.data
        };
      } else {
        return {
          success: false,
          error: 'Order creation failed'
        };
      }
    } catch (error) {
      console.error('Error creating Paymob order:', error);
      return {
        success: false,
        error: error.response?.data?.detail || error.message
      };
    }
  }

  /**
   * Create a payment key for processing
   * @param {Object} params - Payment key parameters
   * @returns {Promise<Object>} - Payment key result
   */
  async createPaymentKey({
    orderId,
    amount,
    currency = 'EGP',
    billingData,
    integrationId = null
  }) {
    try {
      const token = await this.authenticate();
      const amountInCents = Math.round(amount * 100);

      const paymentKeyData = {
        auth_token: token,
        amount_cents: amountInCents,
        expiration: 3600, // 1 hour
        order_id: orderId,
        billing_data: {
          apartment: billingData?.apartment || 'NA',
          email: billingData?.email || '',
          floor: billingData?.floor || 'NA',
          first_name: billingData?.firstName || '',
          street: billingData?.street || 'NA',
          building: billingData?.building || 'NA',
          phone_number: billingData?.phoneNumber || '',
          shipping_method: 'NA',
          postal_code: billingData?.postalCode || 'NA',
          city: billingData?.city || 'Cairo',
          country: billingData?.country || 'EG',
          last_name: billingData?.lastName || '',
          state: billingData?.state || 'Cairo'
        },
        currency,
        integration_id: integrationId || this.integrationId
      };

      const response = await axios.post(`${this.baseUrl}acceptance/payment_keys`, paymentKeyData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      if (response.data.token) {
        return {
          success: true,
          paymentKey: response.data.token,
          data: response.data
        };
      } else {
        return {
          success: false,
          error: 'Payment key creation failed'
        };
      }
    } catch (error) {
      console.error('Error creating Paymob payment key:', error);
      return {
        success: false,
        error: error.response?.data?.detail || error.message
      };
    }
  }

  /**
   * Process card payment
   * @param {Object} params - Card payment parameters
   * @returns {Promise<Object>} - Payment result
   */
  async processCardPayment({
    paymentKey,
    cardNumber,
    expiryMonth,
    expiryYear,
    cvv,
    holderName
  }) {
    try {
      const paymentData = {
        source: {
          identifier: cardNumber,
          subtype: 'CARD'
        },
        payment_token: paymentKey
      };

      const response = await axios.post(`${this.baseUrl}acceptance/payments/pay`, paymentData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      return {
        success: response.data.success || false,
        transactionId: response.data.id,
        status: response.data.success ? 'completed' : 'failed',
        data: response.data
      };
    } catch (error) {
      console.error('Error processing Paymob card payment:', error);
      return {
        success: false,
        error: error.response?.data?.detail || error.message
      };
    }
  }

  /**
   * Process mobile wallet payment
   * @param {Object} params - Mobile wallet parameters
   * @returns {Promise<Object>} - Payment result
   */
  async processMobileWalletPayment({
    paymentKey,
    walletMobileNumber,
    walletType = 'VODAFONE_CASH' // VODAFONE_CASH, ORANGE_MONEY, ETISALAT_CASH
  }) {
    try {
      const paymentData = {
        source: {
          identifier: walletMobileNumber,
          subtype: 'WALLET'
        },
        payment_token: paymentKey
      };

      const response = await axios.post(`${this.baseUrl}acceptance/payments/pay`, paymentData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      return {
        success: response.data.success || false,
        transactionId: response.data.id,
        status: response.data.success ? 'completed' : 'failed',
        redirectUrl: response.data.redirect_url,
        data: response.data
      };
    } catch (error) {
      console.error('Error processing Paymob mobile wallet payment:', error);
      return {
        success: false,
        error: error.response?.data?.detail || error.message
      };
    }
  }

  /**
   * Check transaction status
   * @param {String} transactionId - Transaction ID
   * @returns {Promise<Object>} - Transaction status
   */
  async checkTransactionStatus(transactionId) {
    try {
      const token = await this.authenticate();
      
      const response = await axios.get(`${this.baseUrl}acceptance/transactions/${transactionId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        timeout: 30000
      });

      if (response.data) {
        return {
          success: true,
          status: response.data.success ? 'completed' : 'failed',
          amount: response.data.amount_cents / 100,
          currency: response.data.currency,
          data: response.data
        };
      } else {
        return {
          success: false,
          error: 'Transaction not found'
        };
      }
    } catch (error) {
      console.error('Error checking Paymob transaction status:', error);
      return {
        success: false,
        error: error.response?.data?.detail || error.message
      };
    }
  }

  /**
   * Process refund
   * @param {Object} params - Refund parameters
   * @returns {Promise<Object>} - Refund result
   */
  async processRefund({
    transactionId,
    refundAmount,
    refundReason = 'Customer Request'
  }) {
    try {
      const token = await this.authenticate();
      const amountInCents = Math.round(refundAmount * 100);

      const refundData = {
        auth_token: token,
        transaction_id: transactionId,
        amount_cents: amountInCents,
        reason: refundReason
      };

      const response = await axios.post(`${this.baseUrl}acceptance/void_refund/refund`, refundData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      return {
        success: response.data.success || false,
        refundId: response.data.id,
        status: response.data.success ? 'completed' : 'failed',
        data: response.data
      };
    } catch (error) {
      console.error('Error processing Paymob refund:', error);
      return {
        success: false,
        error: error.response?.data?.detail || error.message
      };
    }
  }

  /**
   * Validate webhook HMAC signature
   * @param {Object} payload - Webhook payload
   * @param {String} signature - Received HMAC signature
   * @returns {Boolean} - Signature validity
   */
  validateWebhookSignature(payload, signature) {
    try {
      // Paymob webhook signature validation
      const {
        amount_cents,
        created_at,
        currency,
        error_occured,
        has_parent_transaction,
        id,
        integration_id,
        is_3d_secure,
        is_auth,
        is_capture,
        is_refunded,
        is_standalone_payment,
        is_voided,
        order_id,
        owner,
        pending,
        source_data_pan,
        source_data_sub_type,
        source_data_type,
        success
      } = payload;

      const concatenatedString = [
        amount_cents,
        created_at,
        currency,
        error_occured,
        has_parent_transaction,
        id,
        integration_id,
        is_3d_secure,
        is_auth,
        is_capture,
        is_refunded,
        is_standalone_payment,
        is_voided,
        order_id,
        owner,
        pending,
        source_data_pan,
        source_data_sub_type,
        source_data_type,
        success
      ].join('');

      const expectedSignature = crypto
        .createHmac('sha512', this.hmacSecret)
        .update(concatenatedString)
        .digest('hex');

      return expectedSignature === signature;
    } catch (error) {
      console.error('Error validating Paymob webhook signature:', error);
      return false;
    }
  }

  /**
   * Process webhook notification
   * @param {Object} payload - Webhook payload
   * @returns {Promise<Object>} - Processing result
   */
  async processWebhook(payload) {
    try {
      const { id: transactionId, success, order } = payload;
      const merchantOrderId = order?.merchant_order_id;

      if (!merchantOrderId) {
        return {
          success: false,
          error: 'Merchant order ID not found in webhook'
        };
      }

      // Find the transaction
      const transaction = await PaymentTransaction.findOne({
        'metadata.merchantOrderId': merchantOrderId
      });

      if (!transaction) {
        return {
          success: false,
          error: 'Transaction not found'
        };
      }

      // Update transaction status
      const newStatus = success ? 'completed' : 'failed';
      transaction.status = newStatus;
      transaction.gatewayResponse = payload;
      transaction.gatewayTransactionId = transactionId;
      
      if (success) {
        transaction.completedAt = new Date();
      }

      await transaction.save();

      return {
        success: true,
        transaction,
        status: newStatus
      };
    } catch (error) {
      console.error('Error processing Paymob webhook:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get supported payment methods
   * @returns {Array} - Supported payment methods
   */
  getSupportedPaymentMethods() {
    return [
      {
        id: 'paymob_card',
        name: 'Credit/Debit Card',
        type: 'card',
        currencies: ['EGP', 'USD', 'EUR'],
        description: 'Pay with your credit or debit card'
      },
      {
        id: 'vodafone_cash',
        name: 'Vodafone Cash',
        type: 'mobile_wallet',
        currencies: ['EGP'],
        description: 'Pay using Vodafone Cash mobile wallet'
      },
      {
        id: 'orange_money',
        name: 'Orange Money',
        type: 'mobile_wallet',
        currencies: ['EGP'],
        description: 'Pay using Orange Money mobile wallet'
      },
      {
        id: 'etisalat_cash',
        name: 'Etisalat Cash',
        type: 'mobile_wallet',
        currencies: ['EGP'],
        description: 'Pay using Etisalat Cash mobile wallet'
      },
      {
        id: 'paymob_installments',
        name: 'Bank Installments',
        type: 'installments',
        currencies: ['EGP'],
        description: 'Pay in installments through your bank'
      }
    ];
  }

  /**
   * Get available installment plans
   * @param {Number} amount - Payment amount
   * @returns {Array} - Available installment plans
   */
  getInstallmentPlans(amount) {
    const plans = [];
    const minAmount = 500; // Minimum amount for installments in EGP

    if (amount >= minAmount) {
      // 3 months
      if (amount >= 500) {
        plans.push({
          months: 3,
          monthlyAmount: Math.ceil(amount / 3),
          totalAmount: amount,
          interestRate: 0
        });
      }

      // 6 months
      if (amount >= 1000) {
        plans.push({
          months: 6,
          monthlyAmount: Math.ceil(amount / 6),
          totalAmount: amount,
          interestRate: 0
        });
      }

      // 12 months
      if (amount >= 2000) {
        plans.push({
          months: 12,
          monthlyAmount: Math.ceil(amount / 12),
          totalAmount: amount,
          interestRate: 0
        });
      }
    }

    return plans;
  }

  /**
   * Convert currencies (basic implementation)
   * @param {Number} amount - Amount to convert
   * @param {String} fromCurrency - Source currency
   * @param {String} toCurrency - Target currency
   * @returns {Promise<Object>} - Conversion result
   */
  async convertCurrency(amount, fromCurrency, toCurrency) {
    try {
      // Basic exchange rates (in production, use a real exchange rate API)
      const exchangeRates = {
        'EGP_USD': 0.032,
        'EGP_EUR': 0.029,
        'USD_EGP': 31.25,
        'EUR_EGP': 34.48,
        'USD_EUR': 0.91,
        'EUR_USD': 1.10
      };

      if (fromCurrency === toCurrency) {
        return {
          success: true,
          convertedAmount: amount,
          originalAmount: amount,
          originalCurrency: fromCurrency,
          targetCurrency: toCurrency,
          exchangeRate: 1
        };
      }

      const rateKey = `${fromCurrency}_${toCurrency}`;
      const rate = exchangeRates[rateKey] || 1;
      const convertedAmount = Math.round((amount * rate) * 100) / 100;
      
      return {
        success: true,
        convertedAmount,
        originalAmount: amount,
        originalCurrency: fromCurrency,
        targetCurrency: toCurrency,
        exchangeRate: rate
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = PaymobService;