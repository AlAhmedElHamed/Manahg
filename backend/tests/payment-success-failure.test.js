const request = require('supertest');
const express = require('express');
const paymentController = require('../controllers/payment.controller');
const PaymentTransaction = require('../models/PaymentTransaction');
const User = require('../models/User');
const PaymentMethod = require('../models/PaymentMethod');

// Mock the models and dependencies
jest.mock('../models/PaymentTransaction');
jest.mock('../models/User');
jest.mock('../models/PaymentMethod');

// Create Express app for testing
const app = express();
app.use(express.json());

// Mock authentication middleware
app.use((req, res, next) => {
  req.user = { id: 'user_123' };
  next();
});

// Add routes
app.post('/api/payment/success', paymentController.handlePaymentSuccess);
app.post('/api/payment/failure', paymentController.handlePaymentFailure);

describe('Payment Success/Failure Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock console methods to avoid noise in tests
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('POST /api/payment/success', () => {
    const mockTransaction = {
      _id: 'transaction_123',
      user: {
        _id: 'user_123',
        name: 'John Doe',
        email: 'john@example.com'
      },
      amount: 99.99,
      currency: 'USD',
      status: 'processing',
      paymentMethod: {
        type: 'card',
        card: {
          last4: '4242',
          brand: 'visa'
        }
      },
      items: [
        {
          type: 'course',
          name: 'JavaScript Fundamentals',
          amount: 99.99
        }
      ],
      metadata: {},
      gatewayResponse: {
        charges: {
          data: [{
            receipt_url: 'https://stripe.com/receipt/123'
          }]
        }
      },
      save: jest.fn().mockResolvedValue(true)
    };

    test('should handle payment success successfully', async () => {
      PaymentTransaction.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockTransaction)
        })
      });

      const response = await request(app)
        .post('/api/payment/success')
        .send({
          transactionId: 'transaction_123',
          funnelId: 'funnel_456',
          stepId: 'step_789'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Payment completed successfully');
      expect(response.body.data.transactionId).toBe('transaction_123');
      expect(response.body.data.amount).toBe(99.99);
      expect(response.body.nextSteps.accessGranted).toBe(true);
      expect(response.body.nextSteps.redirectUrl).toBe('/funnel/funnel_456/success');
    });

    test('should return error when transaction ID is missing', async () => {
      const response = await request(app)
        .post('/api/payment/success')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Transaction ID is required');
      expect(response.body.code).toBe('MISSING_TRANSACTION_ID');
    });

    test('should return error when transaction is not found', async () => {
      PaymentTransaction.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(null)
        })
      });

      const response = await request(app)
        .post('/api/payment/success')
        .send({
          transactionId: 'nonexistent_transaction'
        });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Transaction not found');
      expect(response.body.code).toBe('TRANSACTION_NOT_FOUND');
    });

    test('should deny access to transaction belonging to different user', async () => {
      const differentUserTransaction = {
        ...mockTransaction,
        user: {
          _id: 'different_user',
          name: 'Jane Doe',
          email: 'jane@example.com'
        }
      };

      PaymentTransaction.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(differentUserTransaction)
        })
      });

      const response = await request(app)
        .post('/api/payment/success')
        .send({
          transactionId: 'transaction_123'
        });

      expect(response.status).toBe(403);
      expect(response.body.message).toBe('Access denied to transaction');
      expect(response.body.code).toBe('TRANSACTION_ACCESS_DENIED');
    });

    test('should update transaction status and add funnel metadata', async () => {
      PaymentTransaction.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockTransaction)
        })
      });

      await request(app)
        .post('/api/payment/success')
        .send({
          transactionId: 'transaction_123',
          funnelId: 'funnel_456',
          stepId: 'step_789'
        });

      expect(mockTransaction.status).toBe('completed');
      expect(mockTransaction.completedAt).toBeInstanceOf(Date);
      expect(mockTransaction.metadata.funnelId).toBe('funnel_456');
      expect(mockTransaction.metadata.stepId).toBe('step_789');
      expect(mockTransaction.metadata.completedViaFunnel).toBe(true);
      expect(mockTransaction.save).toHaveBeenCalled();
    });

    test('should handle already completed transactions', async () => {
      const completedTransaction = {
        ...mockTransaction,
        status: 'completed'
      };

      PaymentTransaction.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(completedTransaction)
        })
      });

      const response = await request(app)
        .post('/api/payment/success')
        .send({
          transactionId: 'transaction_123'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      // Should not call save if already completed
      expect(completedTransaction.save).not.toHaveBeenCalled();
    });
  });

  describe('POST /api/payment/failure', () => {
    const mockTransaction = {
      _id: 'transaction_123',
      user: {
        _id: 'user_123',
        name: 'John Doe',
        email: 'john@example.com'
      },
      amount: 99.99,
      currency: 'USD',
      status: 'processing',
      paymentMethod: {
        type: 'card',
        card: {
          last4: '4242',
          brand: 'visa'
        }
      },
      metadata: {},
      save: jest.fn().mockResolvedValue(true)
    };

    test('should handle payment failure successfully', async () => {
      PaymentTransaction.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockTransaction)
        })
      });

      const response = await request(app)
        .post('/api/payment/failure')
        .send({
          transactionId: 'transaction_123',
          funnelId: 'funnel_456',
          stepId: 'step_789',
          errorCode: 'card_declined',
          errorMessage: 'Your card was declined'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Payment failed');
      expect(response.body.error.code).toBe('card_declined');
      expect(response.body.error.message).toBe('Your card was declined');
      expect(response.body.recoveryOptions).toBeDefined();
      expect(response.body.retryOptions).toBeDefined();
    });

    test('should return error when transaction ID is missing', async () => {
      const response = await request(app)
        .post('/api/payment/failure')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Transaction ID is required');
      expect(response.body.code).toBe('MISSING_TRANSACTION_ID');
    });

    test('should update transaction with failure details', async () => {
      PaymentTransaction.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockTransaction)
        })
      });

      await request(app)
        .post('/api/payment/failure')
        .send({
          transactionId: 'transaction_123',
          funnelId: 'funnel_456',
          errorCode: 'insufficient_funds',
          errorMessage: 'Insufficient funds'
        });

      expect(mockTransaction.status).toBe('failed');
      expect(mockTransaction.failedAt).toBeInstanceOf(Date);
      expect(mockTransaction.failureReason).toBe('Insufficient funds');
      expect(mockTransaction.metadata.funnelId).toBe('funnel_456');
      expect(mockTransaction.metadata.failedViaFunnel).toBe(true);
      expect(mockTransaction.metadata.errorCode).toBe('insufficient_funds');
      expect(mockTransaction.save).toHaveBeenCalled();
    });

    test('should generate appropriate recovery options for card declined', async () => {
      PaymentTransaction.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockTransaction)
        })
      });

      const response = await request(app)
        .post('/api/payment/failure')
        .send({
          transactionId: 'transaction_123',
          errorCode: 'card_declined'
        });

      expect(response.body.recoveryOptions.allowRetry).toBe(true);
      expect(response.body.recoveryOptions.suggestedActions).toContain('Try a different payment method');
      expect(response.body.recoveryOptions.alternativePaymentMethods).toContain('paypal');
      expect(response.body.retryOptions.canRetry).toBe(true);
    });

    test('should generate appropriate recovery options for insufficient funds', async () => {
      PaymentTransaction.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockTransaction)
        })
      });

      const response = await request(app)
        .post('/api/payment/failure')
        .send({
          transactionId: 'transaction_123',
          errorCode: 'insufficient_funds'
        });

      expect(response.body.recoveryOptions.suggestedActions).toContain('Check your account balance');
      expect(response.body.recoveryOptions.alternativePaymentMethods).toContain('installments');
    });

    test('should generate default recovery options for unknown errors', async () => {
      PaymentTransaction.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockTransaction)
        })
      });

      const response = await request(app)
        .post('/api/payment/failure')
        .send({
          transactionId: 'transaction_123',
          errorCode: 'unknown_error'
        });

      expect(response.body.recoveryOptions.contactSupport).toBe(true);
      expect(response.body.recoveryOptions.suggestedActions).toContain('Contact support if the issue persists');
    });
  });

  describe('Recovery Options Generation', () => {
    test('should generate recovery options for expired card', async () => {
      const mockTransaction = { _id: 'test' };
      const recoveryOptions = await paymentController.generateRecoveryOptions(mockTransaction, 'expired_card');
      
      expect(recoveryOptions.allowRetry).toBe(true);
      expect(recoveryOptions.suggestedActions).toContain('Update your card information');
      expect(recoveryOptions.alternativePaymentMethods).toContain('paypal');
    });

    test('should generate recovery options for processing error', async () => {
      const mockTransaction = { _id: 'test' };
      const recoveryOptions = await paymentController.generateRecoveryOptions(mockTransaction, 'processing_error');
      
      expect(recoveryOptions.suggestedActions).toContain('Try again in a few minutes');
      expect(recoveryOptions.alternativePaymentMethods).toContain('paypal');
    });
  });

  describe('Analytics Tracking', () => {
    test('should track funnel conversion', async () => {
      const consoleSpy = jest.spyOn(console, 'log');
      
      await paymentController.trackFunnelConversion({
        funnelId: 'funnel_123',
        stepId: 'step_456',
        transactionId: 'transaction_789',
        userId: 'user_123',
        amount: 99.99,
        currency: 'USD'
      });
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Funnel Conversion Tracked:',
        expect.objectContaining({
          event: 'payment_success',
          funnelId: 'funnel_123',
          stepId: 'step_456',
          revenue: 99.99
        })
      );
    });

    test('should track funnel abandonment', async () => {
      const consoleSpy = jest.spyOn(console, 'log');
      
      await paymentController.trackFunnelAbandonment({
        funnelId: 'funnel_123',
        stepId: 'step_456',
        transactionId: 'transaction_789',
        userId: 'user_123',
        failureReason: 'card_declined',
        amount: 99.99
      });
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Funnel Abandonment Tracked:',
        expect.objectContaining({
          event: 'payment_failed',
          funnelId: 'funnel_123',
          failureReason: 'card_declined',
          lostRevenue: 99.99
        })
      );
    });
  });

  describe('Notification Handling', () => {
    test('should send payment success notification', async () => {
      const consoleSpy = jest.spyOn(console, 'log');
      const mockTransaction = {
        _id: 'transaction_123',
        user: { email: 'test@example.com' },
        amount: 99.99,
        currency: 'USD'
      };
      
      await paymentController.sendPaymentSuccessNotification(mockTransaction, 'funnel_123');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Payment Success Notification:',
        expect.objectContaining({
          to: 'test@example.com',
          subject: 'Payment Confirmation',
          transactionId: 'transaction_123',
          funnelId: 'funnel_123'
        })
      );
    });

    test('should send payment failure notification', async () => {
      const consoleSpy = jest.spyOn(console, 'log');
      const mockTransaction = {
        _id: 'transaction_123',
        user: { email: 'test@example.com' },
        failureReason: 'Card declined'
      };
      const recoveryOptions = { allowRetry: true };
      
      await paymentController.sendPaymentFailureNotification(mockTransaction, recoveryOptions, 'funnel_123');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Payment Failure Notification:',
        expect.objectContaining({
          to: 'test@example.com',
          subject: 'Payment Failed - Recovery Options Available',
          transactionId: 'transaction_123',
          recoveryOptions
        })
      );
    });
  });
});