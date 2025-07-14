const FawryService = require('../services/fawry.service');
const axios = require('axios');

// Mock dependencies
jest.mock('../models/payment.model', () => ({
  PaymentTransaction: {
    findOne: jest.fn()
  }
}));

jest.mock('axios');
const mockedAxios = axios;

// Import mocked PaymentTransaction
const { PaymentTransaction } = require('../models/payment.model');

describe('FawryService', () => {
  let fawryService;

  beforeEach(() => {
    fawryService = new FawryService();
    jest.clearAllMocks();
    
    // Mock successful HTTP responses
    mockedAxios.post.mockResolvedValue({
      data: {
        statusCode: 200,
        referenceNumber: 'test-ref-123',
        paymentStatus: 'PAID',
        refundReference: 'test-refund-ref',
        refundStatus: 'SUCCESS',
        nextAction: {
          redirectUrl: 'https://test-payment-url.com'
        },
        expirationTime: '2024-12-31T23:59:59Z'
      }
    });
    
    mockedAxios.get.mockResolvedValue({
      data: {
        statusCode: 200,
        paymentStatus: 'PAID',
        referenceNumber: 'test-ref-123'
      }
    });
    
    // Mock database operations
    PaymentTransaction.findOne.mockResolvedValue({
      _id: 'test-transaction-id',
      status: 'pending',
      save: jest.fn().mockResolvedValue(true)
    });
  });

  describe('generateSignature', () => {
    it('should generate a valid signature', () => {
      const params = {
        merchantRefNum: 'TEST123',
        customerMobile: '01099335362',
        amount: 100
      };
      
      const signature = fawryService.generateSignature(params);
      expect(signature).toBeDefined();
      expect(typeof signature).toBe('string');
      expect(signature.length).toBeGreaterThan(0);
    });

    it('should generate consistent signatures for same input', () => {
      const params = {
        merchantRefNum: 'TEST123',
        customerMobile: '01099335362',
        amount: 100
      };
      
      const signature1 = fawryService.generateSignature(params);
      const signature2 = fawryService.generateSignature(params);
      expect(signature1).toBe(signature2);
    });
  });

  describe('createPaymentRequest', () => {
    it('should create a payment request successfully', async () => {
      const paymentData = {
        merchantRefNum: 'TEST123',
        customerMobile: '01234567890',
        customerEmail: 'test@example.com',
        customerName: 'Test User',
        amount: 100,
        currency: 'EGP',
        description: 'Test payment',
        paymentExpiry: Date.now() + (24 * 60 * 60 * 1000)
      };

      const result = await fawryService.createPaymentRequest(paymentData);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.referenceNumber).toBeDefined();
      expect(result.paymentUrl).toBeDefined();
    });

    it('should handle missing required fields', async () => {
      const paymentData = {
        merchantRefNum: 'TEST123',
        // Missing customerMobile
        amount: 100
      };

      const result = await fawryService.createPaymentRequest(paymentData);
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('checkPaymentStatus', () => {
    it('should check payment status', async () => {
      const referenceNumber = 'TEST123';
      
      const result = await fawryService.checkPaymentStatus(referenceNumber);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.status).toBeDefined();
      expect(['pending', 'PAID', 'failed', 'expired', 'CANCELLED', 'EXPIRED', 'PARTIAL']).toContain(result.status);
    });
  });

  describe('processRefund', () => {
    it('should process refund successfully', async () => {
      const refundData = {
        referenceNumber: 'TEST123',
        refundAmount: 50,
        reason: 'Customer request'
      };

      const result = await fawryService.processRefund(refundData);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.refundId).toBeDefined();
    });
  });

  describe('validateWebhook', () => {
    it('should validate webhook signature', () => {
      const webhookData = {
        referenceNumber: 'TEST123',
        status: 'paid',
        amount: 100
      };
      
      const headers = {
        'x-fawry-signature': 'test-signature'
      };

      const isValid = fawryService.validateWebhookSignature(webhookData, headers.signature);
      expect(typeof isValid).toBe('boolean');
    });
  });

  describe('processWebhook', () => {
    it('should process webhook data', async () => {
      const webhookData = {
        referenceNumber: 'TEST123',
        status: 'paid',
        amount: 100,
        paidAmount: 100,
        paymentMethod: 'card'
      };

      const result = await fawryService.processWebhook(webhookData);
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.transaction).toBeDefined();
      expect(['completed', 'pending', 'failed']).toContain(result.status);
    });
  });

  describe('getSupportedPaymentMethods', () => {
    it('should return supported payment methods', () => {
      const methods = fawryService.getSupportedPaymentMethods();
      
      expect(Array.isArray(methods)).toBe(true);
      expect(methods.length).toBeGreaterThan(0);
      
      // Check that methods contain objects with expected properties
      const methodTypes = methods.map(method => method.type);
      expect(methodTypes).toContain('card');
      expect(methodTypes).toContain('wallet');
      expect(methodTypes).toContain('cash');
      
      // Check structure of first method
      expect(methods[0]).toHaveProperty('id');
      expect(methods[0]).toHaveProperty('name');
      expect(methods[0]).toHaveProperty('type');
      expect(methods[0]).toHaveProperty('currency');
    });
  });

  describe('convertCurrency', () => {
    it('should convert currency from USD to EGP', async () => {
      const result = await fawryService.convertCurrency(100, 'USD', 'EGP');
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.convertedAmount).toBeGreaterThan(0);
      expect(result.exchangeRate).toBeGreaterThan(0);
    });

    it('should handle same currency conversion', async () => {
      const result = await fawryService.convertCurrency(100, 'EGP', 'EGP');
      
      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      expect(result.convertedAmount).toBe(100);
      expect(result.exchangeRate).toBe(1);
    });
  });
});