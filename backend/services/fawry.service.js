/**
 * Fawry Payment Service
 * Handles Fawry payment processing for Egyptian market
 * Supports Fawry wallet, cash collection, and card payments
 */

const axios = require('axios');
const crypto = require('crypto');
const config = require('../config/config');
const { PaymentTransaction, PaymentMethod } = require('../models/payment.model');

class FawryService {
  constructor() {
    this.merchantCode = process.env.FAWRY_MERCHANT_CODE;
    this.securityKey = process.env.FAWRY_SECURITY_KEY;
    this.environment = process.env.FAWRY_ENVIRONMENT || 'sandbox';
    this.baseUrl = this.environment === 'production' 
      ? 'https://atfawry.com/'
      : 'https://atfawry.fawrystaging.com/';
  }

  /**
   * Generate signature for Fawry API requests
   * @param {Object} params - Request parameters
   * @returns {String} - Generated signature
   */
  generateSignature(params) {
    const sortedKeys = Object.keys(params).sort();
    let signatureString = '';
    
    sortedKeys.forEach(key => {
      if (params[key] !== null && params[key] !== undefined) {
        signatureString += params[key];
      }
    });
    
    signatureString += this.securityKey;
    
    return crypto.createHash('sha256').update(signatureString).digest('hex');
  }

  /**
   * Create a payment request with Fawry
   * @param {Object} params - Payment parameters
   * @returns {Promise<Object>} - Payment request result
   */
  async createPaymentRequest({
    amount,
    currency = 'EGP',
    customerEmail,
    customerMobile,
    customerName,
    description,
    merchantRefNum,
    paymentMethod = 'PAYATFAWRY', // PAYATFAWRY, CARD, MWALLET
    items = [],
    returnUrl,
    metadata = {}
  }) {
    try {
      // Validate required parameters
      if (!amount || !customerEmail || !merchantRefNum) {
        throw new Error('Missing required parameters: amount, customerEmail, merchantRefNum');
      }

      // Convert amount to piasters (Fawry uses piasters, not pounds)
      const amountInPiasters = Math.round(amount * 100);

      // Prepare request parameters
      const requestParams = {
        merchantCode: this.merchantCode,
        merchantRefNum,
        customerProfileId: customerEmail,
        customerName: customerName || '',
        customerEmail,
        customerMobile: customerMobile || '',
        paymentMethod,
        amount: amountInPiasters,
        currencyCode: currency,
        language: 'en-gb',
        chargeItems: items.length > 0 ? items : [{
          itemId: 'default',
          description: description || 'Course Payment',
          price: amountInPiasters,
          quantity: 1
        }],
        returnUrl: returnUrl || `${process.env.FRONTEND_URL}/payment/success`,
        authCaptureModePayment: false
      };

      // Generate signature
      const signature = this.generateSignature(requestParams);
      requestParams.signature = signature;

      // Make API request
      const response = await axios.post(
        `${this.baseUrl}ECommerceWeb/Fawry/payments/charge`,
        requestParams,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          timeout: 30000
        }
      );

      if (response.data.statusCode === 200) {
        return {
          success: true,
          paymentId: response.data.referenceNumber,
          paymentUrl: response.data.nextAction?.redirectUrl,
          referenceNumber: response.data.referenceNumber,
          expirationTime: response.data.expirationTime,
          data: response.data
        };
      } else {
        return {
          success: false,
          error: response.data.statusDescription || 'Payment request failed',
          code: response.data.statusCode
        };
      }
    } catch (error) {
      console.error('Error creating Fawry payment request:', error);
      return {
        success: false,
        error: error.response?.data?.statusDescription || error.message
      };
    }
  }

  /**
   * Check payment status
   * @param {String} merchantRefNum - Merchant reference number
   * @returns {Promise<Object>} - Payment status result
   */
  async checkPaymentStatus(merchantRefNum) {
    try {
      const requestParams = {
        merchantCode: this.merchantCode,
        merchantRefNum
      };

      const signature = this.generateSignature(requestParams);
      requestParams.signature = signature;

      const response = await axios.get(
        `${this.baseUrl}ECommerceWeb/Fawry/payments/status`,
        {
          params: requestParams,
          headers: {
            'Accept': 'application/json'
          },
          timeout: 30000
        }
      );

      if (response.data.statusCode === 200) {
        return {
          success: true,
          status: response.data.paymentStatus, // PAID, UNPAID, CANCELLED, EXPIRED, PARTIAL
          amount: response.data.paymentAmount,
          paidAmount: response.data.paidAmount,
          paymentDate: response.data.paymentDate,
          paymentMethod: response.data.paymentMethod,
          data: response.data
        };
      } else {
        return {
          success: false,
          error: response.data.statusDescription || 'Status check failed',
          code: response.data.statusCode
        };
      }
    } catch (error) {
      console.error('Error checking Fawry payment status:', error);
      return {
        success: false,
        error: error.response?.data?.statusDescription || error.message
      };
    }
  }

  /**
   * Process refund
   * @param {Object} params - Refund parameters
   * @returns {Promise<Object>} - Refund result
   */
  async processRefund({
    merchantRefNum,
    refundAmount,
    refundReason = 'Customer Request'
  }) {
    try {
      const requestParams = {
        merchantCode: this.merchantCode,
        merchantRefNum,
        refundAmount: Math.round(refundAmount * 100), // Convert to piasters
        refundReason
      };

      const signature = this.generateSignature(requestParams);
      requestParams.signature = signature;

      const response = await axios.post(
        `${this.baseUrl}ECommerceWeb/Fawry/payments/refund`,
        requestParams,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          timeout: 30000
        }
      );

      if (response.data.statusCode === 200) {
        return {
          success: true,
          refundId: response.data.refundReference,
          status: response.data.refundStatus,
          data: response.data
        };
      } else {
        return {
          success: false,
          error: response.data.statusDescription || 'Refund failed',
          code: response.data.statusCode
        };
      }
    } catch (error) {
      console.error('Error processing Fawry refund:', error);
      return {
        success: false,
        error: error.response?.data?.statusDescription || error.message
      };
    }
  }

  /**
   * Validate webhook signature
   * @param {Object} payload - Webhook payload
   * @param {String} signature - Received signature
   * @returns {Boolean} - Signature validity
   */
  validateWebhookSignature(payload, signature) {
    try {
      const expectedSignature = this.generateSignature(payload);
      return expectedSignature === signature;
    } catch (error) {
      console.error('Error validating Fawry webhook signature:', error);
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
      const { merchantRefNum, paymentStatus, paymentAmount, paymentDate } = payload;

      // Find the transaction
      const transaction = await PaymentTransaction.findOne({
        'metadata.merchantRefNum': merchantRefNum
      });

      if (!transaction) {
        return {
          success: false,
          error: 'Transaction not found'
        };
      }

      // Update transaction status based on Fawry status
      let newStatus;
      switch (paymentStatus) {
        case 'PAID':
          newStatus = 'completed';
          break;
        case 'CANCELLED':
        case 'EXPIRED':
          newStatus = 'failed';
          break;
        case 'PARTIAL':
          newStatus = 'processing';
          break;
        default:
          newStatus = 'pending';
      }

      // Update transaction
      transaction.status = newStatus;
      transaction.gatewayResponse = payload;
      if (paymentDate) {
        transaction.completedAt = new Date(paymentDate);
      }

      await transaction.save();

      return {
        success: true,
        transaction,
        status: newStatus
      };
    } catch (error) {
      console.error('Error processing Fawry webhook:', error);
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
        id: 'fawry_wallet',
        name: 'Fawry Wallet',
        type: 'wallet',
        currency: 'EGP',
        description: 'Pay using your Fawry wallet'
      },
      {
        id: 'fawry_cash',
        name: 'Cash at Fawry',
        type: 'cash',
        currency: 'EGP',
        description: 'Pay cash at any Fawry location'
      },
      {
        id: 'fawry_card',
        name: 'Credit/Debit Card',
        type: 'card',
        currency: 'EGP',
        description: 'Pay with your credit or debit card'
      }
    ];
  }

  /**
   * Convert EGP to other currencies (basic implementation)
   * @param {Number} amount - Amount in EGP
   * @param {String} targetCurrency - Target currency
   * @returns {Promise<Object>} - Conversion result
   */
  async convertCurrency(amount, targetCurrency = 'USD') {
    try {
      // This is a basic implementation. In production, use a real exchange rate API
      const exchangeRates = {
        'USD': 0.032, // 1 EGP = 0.032 USD (approximate)
        'EUR': 0.029, // 1 EGP = 0.029 EUR (approximate)
        'EGP': 1
      };

      const rate = exchangeRates[targetCurrency] || 1;
      const convertedAmount = Math.round((amount * rate) * 100) / 100;
      
      return {
        success: true,
        convertedAmount,
        originalAmount: amount,
        originalCurrency: 'EGP',
        targetCurrency,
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

module.exports = FawryService;