const PaymobService = require('../services/paymob.service');
const PaymentTransaction = require('../models/payment.model').PaymentTransaction;
const axios = require('axios');

// Mock dependencies
jest.mock('../models/payment.model', () => ({
  PaymentTransaction: {
    findOne: jest.fn()
  }
}));

jest.mock('axios');
const mockedAxios = axios;

describe('PaymobService', () => {
  let paymobService;

  beforeEach(() => {
    paymobService = new PaymobService();
    jest.clearAllMocks();
    
    // Mock successful HTTP responses
    mockedAxios.post.mockResolvedValue({
      data: {
        token: 'test-auth-token',
        id: 12345,
        payment_key: 'test-payment-key',
        success: true,
        pending: false,
        refund_id: 'test-refund-id'
      }
    });
    
    mockedAxios.get.mockResolvedValue({
      data: {
        success: true,
        pending: false
      }
    });
    
    // Mock database operations
    PaymentTransaction.findOne.mockResolvedValue({
      _id: 'test-transaction-id',
      status: 'pending',
      save: jest.fn().mockResolvedValue(true)
    });
  });

  describe('authenticate', () => {
    it('should authenticate successfully', async () => {
      const result = await paymobService.authenticate();
      
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
      expect(result).toBe('test-auth-token');
    });

    it('should handle authentication failure', async () => {
      // Mock authentication failure
      mockedAxios.post.mockRejectedValueOnce(new Error('Authentication failed'));
      
      await expect(paymobService.authenticate()).rejects.toThrow('Paymob authentication failed');
    });
  });

  describe('createOrder', () => {
    it('should create an order successfully', async () => {
      const orderData = {
        merchantOrderId: 'TEST123',
        amount: 100,
        currency: 'EGP',
        description: 'Test order'
      };

      const result = await paymobService.createOrder(orderData);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.orderId).toBeDefined();
      expect(typeof result.orderId).toBe('number');
    });

    it('should handle API errors', async () => {
      // Mock API error response
      mockedAxios.post.mockRejectedValueOnce({
        response: {
          data: {
            detail: 'Invalid request data'
          }
        }
      });
      
      const orderData = {
        merchantOrderId: 'TEST123',
        amount: 100
      };

      const result = await paymobService.createOrder(orderData);
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('createPaymentKey', () => {
    it('should create a payment key successfully', async () => {
      const paymentData = {
        orderId: 12345,
        amount: 100,
        currency: 'EGP',
        customerData: {
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
          phone: '+201234567890'
        }
      };

      const result = await paymobService.createPaymentKey(paymentData);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.paymentKey).toBeDefined();
      expect(typeof result.paymentKey).toBe('string');
    });
  });

  describe('processCardPayment', () => {
    it('should process card payment successfully', async () => {
      const paymentData = {
        paymentKey: 'test-payment-key',
        cardData: {
          pan: '4111111111111111',
          cvv: '123',
          holderName: 'Test User',
          expiryMonth: '12',
          expiryYear: '25'
        }
      };

      const result = await paymobService.processCardPayment(paymentData);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
    });
  });

  describe('processMobileWalletPayment', () => {
    it('should process mobile wallet payment successfully', async () => {
      const paymentData = {
        paymentKey: 'test-payment-key',
        walletMobile: '01234567890'
      };

      const result = await paymobService.processMobileWalletPayment(paymentData);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
    });
  });

  describe('checkTransactionStatus', () => {
    it('should check transaction status', async () => {
      const transactionId = 12345;
      
      const result = await paymobService.checkTransactionStatus(transactionId);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.status).toBeDefined();
      expect(['pending', 'completed', 'failed', 'voided']).toContain(result.status);
    });
  });

  describe('processRefund', () => {
    it('should process refund successfully', async () => {
      const refundData = {
        transactionId: 12345,
        refundAmount: 50,
        reason: 'Customer request'
      };

      const result = await paymobService.processRefund(refundData);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.refundId).toBeDefined();
    });
  });

  describe('validateWebhookSignature', () => {
    it('should validate webhook signature', () => {
      const webhookData = {
        id: 12345,
        success: true,
        amount_cents: 10000,
        currency: 'EGP'
      };
      
      const signature = 'test-signature';

      const isValid = paymobService.validateWebhookSignature(webhookData, signature);
      expect(typeof isValid).toBe('boolean');
    });
  });

  describe('processWebhook', () => {
    it('should process webhook data successfully', async () => {
      const mockTransaction = {
        _id: 'test-transaction-id',
        status: 'pending',
        save: jest.fn().mockResolvedValue(true)
      };
      
      PaymentTransaction.findOne.mockResolvedValue(mockTransaction);
      
      const webhookData = {
        id: 12345,
        success: true,
        amount_cents: 10000,
        currency: 'EGP',
        order: {
          id: 67890,
          merchant_order_id: 'TEST123'
        }
      };

      const result = await paymobService.processWebhook(webhookData);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.transaction).toBeDefined();
      expect(result.status).toBe('completed');
    });

    it('should handle failed payment webhook', async () => {
      const mockTransaction = {
        _id: 'test-transaction-id',
        status: 'pending',
        save: jest.fn().mockResolvedValue(true)
      };
      
      PaymentTransaction.findOne.mockResolvedValue(mockTransaction);
      
      const webhookData = {
        id: 12345,
        success: false,
        amount_cents: 10000,
        currency: 'EGP',
        order: {
          id: 67890,
          merchant_order_id: 'TEST123'
        }
      };

      const result = await paymobService.processWebhook(webhookData);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.transaction).toBeDefined();
      expect(result.status).toBe('failed');
    });
  });

  describe('getSupportedPaymentMethods', () => {
    it('should return supported payment methods', () => {
      const methods = paymobService.getSupportedPaymentMethods();
      
      expect(Array.isArray(methods)).toBe(true);
      expect(methods.length).toBeGreaterThan(0);
      
      // Check that methods contain objects with expected properties
      const methodTypes = methods.map(method => method.type);
      expect(methodTypes).toContain('card');
      expect(methodTypes).toContain('mobile_wallet');
      expect(methodTypes).toContain('installments');
      
      // Check structure of first method
      expect(methods[0]).toHaveProperty('id');
      expect(methods[0]).toHaveProperty('name');
      expect(methods[0]).toHaveProperty('type');
      expect(methods[0]).toHaveProperty('currencies');
    });
  });

  describe('convertCurrency', () => {
    it('should convert currency from USD to EGP', async () => {
      const result = await paymobService.convertCurrency(100, 'USD', 'EGP');
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.convertedAmount).toBeGreaterThan(0);
      expect(result.exchangeRate).toBeGreaterThan(0);
    });

    it('should handle same currency conversion', async () => {
      const result = await paymobService.convertCurrency(100, 'EGP', 'EGP');
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.convertedAmount).toBe(100);
      expect(result.exchangeRate).toBe(1);
    });
  });

  describe('integration tests', () => {
    it('should complete full payment flow', async () => {
      // Mock successful responses for the flow
      mockedAxios.post
        .mockResolvedValueOnce({ data: { token: 'test-auth-token' } }) // authenticate
        .mockResolvedValueOnce({ data: { id: 12345 } }) // create order
        .mockResolvedValueOnce({ data: { token: 'test-payment-key' } }); // create payment key
      
      mockedAxios.get.mockResolvedValueOnce({ 
        data: { success: true, pending: false } 
      }); // check status
      
      // 1. Authenticate
      const authResult = await paymobService.authenticate();
      expect(typeof authResult).toBe('string');
      expect(authResult).toBe('test-auth-token');

      // 2. Create order
      const orderResult = await paymobService.createOrder({
        merchantOrderId: 'INTEGRATION_TEST_123',
        amount: 100,
        currency: 'EGP',
        description: 'Integration test order'
      });
      expect(orderResult.success).toBe(true);

      // 3. Create payment key
      const paymentKeyResult = await paymobService.createPaymentKey({
        orderId: orderResult.orderId,
        amount: 100,
        currency: 'EGP',
        customerData: {
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
          phone: '+201234567890'
        }
      });
      expect(paymentKeyResult.success).toBe(true);

      // 4. Check transaction status
      const statusResult = await paymobService.checkTransactionStatus(orderResult.orderId);
      expect(statusResult.success).toBe(true);
    });
  });
});