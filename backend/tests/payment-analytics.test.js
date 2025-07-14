const request = require('supertest');
const express = require('express');
const paymentController = require('../controllers/payment.controller');

// Create Express app for testing
const app = express();
app.use(express.json());

// Mock authentication middleware
app.use((req, res, next) => {
  req.user = { id: 'user_123' };
  next();
});

// Add analytics routes
app.get('/api/payment/analytics/conversion', paymentController.getFunnelConversionAnalytics);
app.get('/api/payment/analytics/abandonment', paymentController.getPaymentAbandonmentAnalytics);
app.get('/api/payment/analytics/payment-methods', paymentController.getPaymentMethodAnalytics);
app.get('/api/payment/analytics/revenue-attribution', paymentController.getRevenueAttributionAnalytics);

describe('Payment Analytics and Tracking', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock console methods to avoid noise in tests
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Funnel Conversion Tracking', () => {
    test('should track funnel conversion with comprehensive data', async () => {
      const consoleSpy = jest.spyOn(console, 'log');
      
      const conversionData = {
        funnelId: 'funnel_123',
        stepId: 'step_456',
        transactionId: 'transaction_789',
        userId: 'user_123',
        amount: 99.99,
        currency: 'USD',
        paymentMethod: 'card',
        sessionId: 'session_abc',
        userAgent: 'Mozilla/5.0...',
        referrer: 'https://google.com',
        conversionTime: 120, // 2 minutes
        previousAttempts: 1
      };
      
      await paymentController.trackFunnelConversion(conversionData);
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Funnel Conversion Tracked:',
        expect.objectContaining({
          event: 'payment_success',
          funnelId: 'funnel_123',
          stepId: 'step_456',
          revenue: 99.99,
          paymentMethod: 'card',
          conversionTime: 120,
          previousAttempts: 1
        })
      );
      
      // Should also log analytics storage
      expect(consoleSpy).toHaveBeenCalledWith(
        'Storing Funnel Analytics:',
        expect.objectContaining({
          collection: 'funnel_analytics',
          data: expect.objectContaining({
            type: 'conversion',
            event: 'payment_success'
          })
        })
      );
      
      // Should log metrics update
      expect(consoleSpy).toHaveBeenCalledWith(
        'Updating Funnel Metrics:',
        expect.objectContaining({
          funnelId: 'funnel_123',
          stepId: 'step_456',
          eventType: 'conversion',
          amount: 99.99
        })
      );
      
      // Should log payment method performance tracking
      expect(consoleSpy).toHaveBeenCalledWith(
        'Tracking Payment Method Performance:',
        expect.objectContaining({
          paymentMethod: 'card',
          funnelId: 'funnel_123',
          success: true,
          amount: 99.99
        })
      );
    });

    test('should handle conversion tracking errors gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error');
      
      // Pass invalid data to trigger error
      await paymentController.trackFunnelConversion(null);
      
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error tracking funnel conversion:',
        expect.any(Error)
      );
    });
  });

  describe('Funnel Abandonment Tracking', () => {
    test('should track funnel abandonment with detailed data', async () => {
      const consoleSpy = jest.spyOn(console, 'log');
      
      const abandonmentData = {
        funnelId: 'funnel_123',
        stepId: 'step_456',
        transactionId: 'transaction_789',
        userId: 'user_123',
        failureReason: 'card_declined',
        amount: 99.99,
        currency: 'USD',
        paymentMethod: 'card',
        sessionId: 'session_abc',
        timeOnStep: 45, // 45 seconds
        attemptNumber: 2,
        errorCode: 'CARD_DECLINED',
        recoveryOffered: true
      };
      
      await paymentController.trackFunnelAbandonment(abandonmentData);
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Funnel Abandonment Tracked:',
        expect.objectContaining({
          event: 'payment_failed',
          funnelId: 'funnel_123',
          failureReason: 'card_declined',
          lostRevenue: 99.99,
          timeOnStep: 45,
          attemptNumber: 2,
          recoveryOffered: true
        })
      );
      
      // Should log analytics storage
      expect(consoleSpy).toHaveBeenCalledWith(
        'Storing Funnel Analytics:',
        expect.objectContaining({
          collection: 'funnel_analytics',
          data: expect.objectContaining({
            type: 'abandonment',
            event: 'payment_failed'
          })
        })
      );
    });

    test('should handle abandonment tracking errors gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error');
      
      await paymentController.trackFunnelAbandonment(null);
      
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error tracking funnel abandonment:',
        expect.any(Error)
      );
    });
  });

  describe('Payment Method Performance Tracking', () => {
    test('should track successful payment method performance', async () => {
      const consoleSpy = jest.spyOn(console, 'log');
      
      const performanceData = {
        paymentMethod: 'paypal',
        funnelId: 'funnel_123',
        success: true,
        amount: 149.99,
        currency: 'USD'
      };
      
      await paymentController.trackPaymentMethodPerformance(performanceData);
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Tracking Payment Method Performance:',
        expect.objectContaining({
          paymentMethod: 'paypal',
          funnelId: 'funnel_123',
          success: true,
          amount: 149.99,
          currency: 'USD'
        })
      );
    });

    test('should track failed payment method performance', async () => {
      const consoleSpy = jest.spyOn(console, 'log');
      
      const performanceData = {
        paymentMethod: 'card',
        funnelId: 'funnel_123',
        success: false,
        failureReason: 'insufficient_funds',
        amount: 99.99,
        currency: 'USD'
      };
      
      await paymentController.trackPaymentMethodPerformance(performanceData);
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Tracking Payment Method Performance:',
        expect.objectContaining({
          paymentMethod: 'card',
          success: false,
          failureReason: 'insufficient_funds',
          amount: 99.99
        })
      );
    });
  });

  describe('GET /api/payment/analytics/conversion', () => {
    test('should return funnel conversion analytics', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/conversion')
        .query({
          funnelId: 'funnel_123',
          stepId: 'step_456',
          dateRange: 'last_30_days'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('funnelId', 'funnel_123');
      expect(response.body.data).toHaveProperty('metrics');
      expect(response.body.data.metrics).toHaveProperty('totalVisitors');
      expect(response.body.data.metrics).toHaveProperty('totalConversions');
      expect(response.body.data.metrics).toHaveProperty('conversionRate');
      expect(response.body.data.metrics).toHaveProperty('totalRevenue');
      expect(response.body.data.metrics).toHaveProperty('paymentMethodPerformance');
      expect(response.body.data.metrics).toHaveProperty('conversionsByStep');
    });

    test('should return conversion analytics with default parameters', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/conversion');

      expect(response.status).toBe(200);
      expect(response.body.data.dateRange).toBe('last_30_days');
    });
  });

  describe('GET /api/payment/analytics/abandonment', () => {
    test('should return payment abandonment analytics', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/abandonment')
        .query({
          funnelId: 'funnel_123',
          dateRange: 'last_7_days'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('funnelId', 'funnel_123');
      expect(response.body.data).toHaveProperty('metrics');
      expect(response.body.data.metrics).toHaveProperty('totalAbandonment');
      expect(response.body.data.metrics).toHaveProperty('abandonmentRate');
      expect(response.body.data.metrics).toHaveProperty('lostRevenue');
      expect(response.body.data.metrics).toHaveProperty('topAbandonmentReasons');
      expect(response.body.data.metrics).toHaveProperty('abandonmentByPaymentMethod');
      expect(response.body.data).toHaveProperty('recoveryOpportunities');
    });

    test('should include recovery opportunities in abandonment analytics', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/abandonment');

      expect(response.body.data.recoveryOpportunities).toHaveProperty('retryEligible');
      expect(response.body.data.recoveryOpportunities).toHaveProperty('emailRecoveryEligible');
      expect(response.body.data.recoveryOpportunities).toHaveProperty('estimatedRecoverableRevenue');
    });
  });

  describe('GET /api/payment/analytics/payment-methods', () => {
    test('should return payment method analytics', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/payment-methods')
        .query({
          funnelId: 'funnel_123',
          dateRange: 'last_30_days'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('paymentMethods');
      expect(Array.isArray(response.body.data.paymentMethods)).toBe(true);
      
      const cardMethod = response.body.data.paymentMethods.find(m => m.method === 'card');
      expect(cardMethod).toHaveProperty('totalAttempts');
      expect(cardMethod).toHaveProperty('successfulPayments');
      expect(cardMethod).toHaveProperty('failedPayments');
      expect(cardMethod).toHaveProperty('conversionRate');
      expect(cardMethod).toHaveProperty('totalRevenue');
      expect(cardMethod).toHaveProperty('topFailureReasons');
      expect(cardMethod).toHaveProperty('processingTime');
    });

    test('should include recommendations in payment method analytics', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/payment-methods');

      expect(response.body.data).toHaveProperty('recommendations');
      expect(Array.isArray(response.body.data.recommendations)).toBe(true);
      
      const recommendation = response.body.data.recommendations[0];
      expect(recommendation).toHaveProperty('type');
      expect(recommendation).toHaveProperty('message');
      expect(recommendation).toHaveProperty('impact');
    });
  });

  describe('GET /api/payment/analytics/revenue-attribution', () => {
    test('should return revenue attribution analytics', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/revenue-attribution')
        .query({
          funnelId: 'funnel_123',
          dateRange: 'last_30_days',
          attributionModel: 'first_click'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('funnelId', 'funnel_123');
      expect(response.body.data).toHaveProperty('attributionModel', 'first_click');
      expect(response.body.data).toHaveProperty('totalRevenue');
      expect(response.body.data).toHaveProperty('attribution');
      
      const attribution = response.body.data.attribution;
      expect(attribution).toHaveProperty('channels');
      expect(attribution).toHaveProperty('campaigns');
      expect(attribution).toHaveProperty('funnelSteps');
      
      expect(Array.isArray(attribution.channels)).toBe(true);
      expect(attribution.channels[0]).toHaveProperty('channel');
      expect(attribution.channels[0]).toHaveProperty('revenue');
      expect(attribution.channels[0]).toHaveProperty('percentage');
      expect(attribution.channels[0]).toHaveProperty('conversions');
    });

    test('should include customer journey data', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/revenue-attribution');

      expect(response.body.data).toHaveProperty('customerJourney');
      const journey = response.body.data.customerJourney;
      expect(journey).toHaveProperty('averageTouchpoints');
      expect(journey).toHaveProperty('averageTimeToConversion');
      expect(journey).toHaveProperty('topConversionPaths');
    });

    test('should include insights and recommendations', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/revenue-attribution');

      expect(response.body.data).toHaveProperty('insights');
      expect(Array.isArray(response.body.data.insights)).toBe(true);
      
      const insight = response.body.data.insights[0];
      expect(insight).toHaveProperty('type');
      expect(insight).toHaveProperty('message');
      expect(insight).toHaveProperty('recommendation');
    });

    test('should default to last_click attribution model', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/revenue-attribution');

      expect(response.body.data.attributionModel).toBe('last_click');
    });
  });

  describe('Analytics Error Handling', () => {
    test('should handle conversion analytics errors', async () => {
      // Mock an error in the controller
      const originalMethod = paymentController.getFunnelConversionAnalytics;
      paymentController.getFunnelConversionAnalytics = jest.fn().mockImplementation((req, res) => {
        throw new Error('Database connection failed');
      });

      const response = await request(app)
        .get('/api/payment/analytics/conversion');

      expect(response.status).toBe(500);
      expect(response.body.message).toBe('Error retrieving funnel analytics');
      expect(response.body.code).toBe('ANALYTICS_RETRIEVAL_ERROR');

      // Restore original method
      paymentController.getFunnelConversionAnalytics = originalMethod;
    });

    test('should handle abandonment analytics errors', async () => {
      const originalMethod = paymentController.getPaymentAbandonmentAnalytics;
      paymentController.getPaymentAbandonmentAnalytics = jest.fn().mockImplementation((req, res) => {
        throw new Error('Analytics service unavailable');
      });

      const response = await request(app)
        .get('/api/payment/analytics/abandonment');

      expect(response.status).toBe(500);
      expect(response.body.code).toBe('ABANDONMENT_ANALYTICS_ERROR');

      paymentController.getPaymentAbandonmentAnalytics = originalMethod;
    });

    test('should handle payment method analytics errors', async () => {
      const originalMethod = paymentController.getPaymentMethodAnalytics;
      paymentController.getPaymentMethodAnalytics = jest.fn().mockImplementation((req, res) => {
        throw new Error('Payment method data unavailable');
      });

      const response = await request(app)
        .get('/api/payment/analytics/payment-methods');

      expect(response.status).toBe(500);
      expect(response.body.code).toBe('PAYMENT_METHOD_ANALYTICS_ERROR');

      paymentController.getPaymentMethodAnalytics = originalMethod;
    });

    test('should handle revenue attribution analytics errors', async () => {
      const originalMethod = paymentController.getRevenueAttributionAnalytics;
      paymentController.getRevenueAttributionAnalytics = jest.fn().mockImplementation((req, res) => {
        throw new Error('Attribution data unavailable');
      });

      const response = await request(app)
        .get('/api/payment/analytics/revenue-attribution');

      expect(response.status).toBe(500);
      expect(response.body.code).toBe('REVENUE_ATTRIBUTION_ERROR');

      paymentController.getRevenueAttributionAnalytics = originalMethod;
    });
  });

  describe('Analytics Data Validation', () => {
    test('should validate conversion analytics response structure', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/conversion');

      expect(response.body.data.metrics).toHaveProperty('totalVisitors');
      expect(response.body.data.metrics).toHaveProperty('totalConversions');
      expect(response.body.data.metrics).toHaveProperty('conversionRate');
      expect(response.body.data.metrics).toHaveProperty('totalRevenue');
      expect(response.body.data.metrics).toHaveProperty('averageOrderValue');
      expect(response.body.data.metrics).toHaveProperty('abandonmentRate');
      
      expect(typeof response.body.data.metrics.totalVisitors).toBe('number');
      expect(typeof response.body.data.metrics.conversionRate).toBe('number');
      expect(typeof response.body.data.metrics.totalRevenue).toBe('number');
    });

    test('should validate abandonment analytics response structure', async () => {
      const response = await request(app)
        .get('/api/payment/analytics/abandonment');

      expect(response.body.data.metrics.topAbandonmentReasons).toBeInstanceOf(Array);
      expect(response.body.data.metrics.abandonmentByPaymentMethod).toBeInstanceOf(Array);
      expect(response.body.data.metrics.timeToAbandonment).toBeInstanceOf(Object);
      
      const topReason = response.body.data.metrics.topAbandonmentReasons[0];
      expect(topReason).toHaveProperty('reason');
      expect(topReason).toHaveProperty('count');
      expect(topReason).toHaveProperty('percentage');
      expect(topReason).toHaveProperty('lostRevenue');
    });
  });
});