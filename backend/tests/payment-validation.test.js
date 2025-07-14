const { PaymentValidation, PaymentErrorHandler } = require('../controllers/payment.controller');
const PaymentMethod = require('../models/PaymentMethod');
const User = require('../models/User');

// Mock the models
jest.mock('../models/PaymentMethod');
jest.mock('../models/User');

describe('Payment Validation and Error Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('PaymentValidation', () => {
    describe('validateAmount', () => {
      test('should validate positive amount', () => {
        const result = PaymentValidation.validateAmount(100, 'USD');
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });

      test('should reject negative amount', () => {
        const result = PaymentValidation.validateAmount(-50, 'USD');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Amount must be positive');
      });

      test('should reject zero amount', () => {
        const result = PaymentValidation.validateAmount(0, 'USD');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Amount must be positive');
      });

      test('should reject amount below minimum for USD', () => {
        const result = PaymentValidation.validateAmount(0.4, 'USD');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Amount must be at least $0.50 USD');
      });

      test('should reject amount above maximum', () => {
        const result = PaymentValidation.validateAmount(1000000, 'USD');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Amount exceeds maximum limit of $999,999.99');
      });
    });

    describe('validateCurrency', () => {
      test('should validate supported currency', () => {
        const result = PaymentValidation.validateCurrency('USD');
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });

      test('should reject unsupported currency', () => {
        const result = PaymentValidation.validateCurrency('XYZ');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Currency XYZ is not supported');
      });

      test('should reject empty currency', () => {
        const result = PaymentValidation.validateCurrency('');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Currency is required');
      });
    });

    describe('validatePaymentType', () => {
      test('should validate supported payment type', () => {
        const result = PaymentValidation.validatePaymentType('course_purchase');
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });

      test('should reject unsupported payment type', () => {
        const result = PaymentValidation.validatePaymentType('invalid_type');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Payment type invalid_type is not supported');
      });

      test('should reject empty payment type', () => {
        const result = PaymentValidation.validatePaymentType('');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Payment type is required');
      });
    });

    describe('validatePaymentItems', () => {
      test('should validate items with correct total', () => {
        const items = [
          { name: 'Course A', amount: 50 },
          { name: 'Course B', amount: 30 }
        ];
        const result = PaymentValidation.validatePaymentItems(items, 80);
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });

      test('should reject items with incorrect total', () => {
        const items = [
          { name: 'Course A', amount: 50 },
          { name: 'Course B', amount: 30 }
        ];
        const result = PaymentValidation.validatePaymentItems(items, 100);
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Total amount of items (80) does not match payment amount (100)');
      });

      test('should reject items without required fields', () => {
        const items = [
          { name: 'Course A' }, // missing amount
          { amount: 30 } // missing name
        ];
        const result = PaymentValidation.validatePaymentItems(items, 30);
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Item at index 0 is missing required field: amount');
        expect(result.errors).toContain('Item at index 1 is missing required field: name');
      });
    });

    describe('validatePaymentMethod', () => {
      test('should validate existing payment method', async () => {
        const mockPaymentMethod = {
          _id: 'pm_123',
          userId: 'user_123',
          isActive: true,
          stripePaymentMethodId: 'pm_stripe_123'
        };
        
        PaymentMethod.findById.mockResolvedValue(mockPaymentMethod);
        
        const result = await PaymentValidation.validatePaymentMethod('pm_123', 'user_123');
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });

      test('should reject non-existent payment method', async () => {
        PaymentMethod.findById.mockResolvedValue(null);
        
        const result = await PaymentValidation.validatePaymentMethod('pm_123', 'user_123');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Payment method not found');
      });

      test('should reject payment method belonging to different user', async () => {
        const mockPaymentMethod = {
          _id: 'pm_123',
          userId: 'different_user',
          isActive: true,
          stripePaymentMethodId: 'pm_stripe_123'
        };
        
        PaymentMethod.findById.mockResolvedValue(mockPaymentMethod);
        
        const result = await PaymentValidation.validatePaymentMethod('pm_123', 'user_123');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Payment method does not belong to user');
      });

      test('should reject inactive payment method', async () => {
        const mockPaymentMethod = {
          _id: 'pm_123',
          userId: 'user_123',
          isActive: false,
          stripePaymentMethodId: 'pm_stripe_123'
        };
        
        PaymentMethod.findById.mockResolvedValue(mockPaymentMethod);
        
        const result = await PaymentValidation.validatePaymentMethod('pm_123', 'user_123');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Payment method is not active');
      });
    });
  });

  describe('PaymentErrorHandler', () => {
    describe('handleStripeError', () => {
      test('should handle card declined error', () => {
        const stripeError = {
          type: 'card_error',
          code: 'card_declined',
          message: 'Your card was declined.'
        };
        
        const result = PaymentErrorHandler.handleStripeError(stripeError);
        expect(result.message).toBe('Your card was declined.');
        expect(result.code).toBe('CARD_DECLINED');
        expect(result.userAction).toBe('Please try a different payment method or contact your bank.');
      });

      test('should handle insufficient funds error', () => {
        const stripeError = {
          type: 'card_error',
          code: 'insufficient_funds',
          message: 'Your card has insufficient funds.'
        };
        
        const result = PaymentErrorHandler.handleStripeError(stripeError);
        expect(result.message).toBe('Your card has insufficient funds.');
        expect(result.code).toBe('INSUFFICIENT_FUNDS');
        expect(result.userAction).toBe('Please check your account balance or use a different payment method.');
      });

      test('should handle generic error', () => {
        const stripeError = {
          type: 'api_error',
          code: 'unknown_error',
          message: 'An unknown error occurred.'
        };
        
        const result = PaymentErrorHandler.handleStripeError(stripeError);
        expect(result.message).toBe('An unknown error occurred.');
        expect(result.code).toBe('PAYMENT_PROCESSING_ERROR');
        expect(result.userAction).toBe('Please try again or contact support.');
      });
    });

    describe('handleValidationErrors', () => {
      test('should combine multiple validation errors', () => {
        const validationResults = [
          { isValid: false, errors: ['Amount must be positive'] },
          { isValid: false, errors: ['Currency is required'] },
          { isValid: true, errors: [] }
        ];
        
        const result = PaymentErrorHandler.handleValidationErrors(validationResults);
        expect(result.message).toBe('Validation failed');
        expect(result.code).toBe('VALIDATION_ERROR');
        expect(result.errors).toEqual(['Amount must be positive', 'Currency is required']);
      });
    });

    describe('logPaymentError', () => {
      test('should log error with context', () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
        const error = new Error('Test error');
        const context = { userId: 'user_123', amount: 100 };
        
        PaymentErrorHandler.logPaymentError(error, context);
        
        expect(consoleSpy).toHaveBeenCalledWith(
          'Payment Error:',
          expect.objectContaining({
            message: 'Test error',
            context: context,
            timestamp: expect.any(String)
          })
        );
        
        consoleSpy.mockRestore();
      });
    });
  });
});