# Payment System Implementation

This document outlines the enhanced payment system implementation for the CourseFunnels platform, based on Phase 1 of the payment roadmap.

## Overview

The payment system provides comprehensive payment processing capabilities including:
- Enhanced Stripe integration
- Payment method management
- Transaction processing and tracking
- Subscription management
- Refund processing
- Webhook handling for real-time updates
- Marketplace payment support

## Architecture

### Core Components

1. **Models** (`models/payment.model.js`)
   - `PaymentMethod`: Stores user payment methods (cards, PayPal, etc.)
   - `PaymentTransaction`: Records all payment transactions

2. **Services**
   - `services/stripe.service.js`: Core Stripe integration
   - `services/stripe-webhook.service.js`: Webhook event processing

3. **Controllers**
   - `controllers/payment.controller.js`: Payment API endpoints
   - `controllers/webhook.controller.js`: Webhook handling

4. **Routes**
   - `routes/payment.routes.js`: Payment API routes
   - `routes/webhook.routes.js`: Webhook endpoints

## API Endpoints

### Payment Methods

```http
GET    /api/payment/methods           # Get user's payment methods
GET    /api/payment/methods/:id       # Get specific payment method
POST   /api/payment/methods           # Add new payment method
PUT    /api/payment/methods/:id       # Update payment method
DELETE /api/payment/methods/:id       # Delete payment method
PUT    /api/payment/methods/:id/default # Set as default
```

### Payment Processing

```http
POST   /api/payment/process           # Process a payment
POST   /api/payment/confirm           # Confirm payment intent
POST   /api/payment/refund/:id        # Process refund
POST   /api/payment/subscription      # Create subscription
```

### Payment History

```http
GET    /api/payment/history           # Get payment history
GET    /api/payment/transactions/:id  # Get specific transaction
```

### Webhooks

```http
POST   /api/webhooks/stripe           # Stripe webhook endpoint
POST   /api/webhooks/paypal           # PayPal webhook endpoint
GET    /api/webhooks/payment/status   # Webhook status
```

## Usage Examples

### 1. Adding a Payment Method

```javascript
const response = await fetch('/api/payment/methods', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    type: 'card',
    card: {
      brand: 'visa',
      last4: '4242',
      expMonth: 12,
      expYear: 2025,
      cardholderName: 'John Doe'
    },
    gatewayPaymentMethodId: 'pm_1234567890'
  })
});
```

### 2. Processing a Payment

```javascript
const response = await fetch('/api/payment/process', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    amount: 2999, // $29.99 in cents
    currency: 'USD',
    paymentMethodId: 'payment_method_id',
    paymentType: 'one_time',
    description: 'Course purchase',
    items: [{
      type: 'course',
      itemId: 'course_id',
      name: 'JavaScript Fundamentals',
      quantity: 1,
      unitPrice: 2999,
      totalPrice: 2999
    }]
  })
});
```

### 3. Creating a Subscription

```javascript
const response = await fetch('/api/payment/subscription', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    priceId: 'price_1234567890',
    paymentMethodId: 'pm_1234567890',
    trialPeriodDays: 7,
    metadata: {
      planName: 'Premium Plan'
    }
  })
});
```

### 4. Processing a Refund

```javascript
const response = await fetch(`/api/payment/refund/${transactionId}`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    amount: 2999, // Optional: partial refund
    reason: 'requested_by_customer'
  })
});
```

## Environment Variables

Ensure these environment variables are set:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# PayPal Configuration (for future use)
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_ENVIRONMENT=sandbox
```

## Webhook Configuration

### Stripe Webhooks

1. In your Stripe Dashboard, go to Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
3. Select these events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `account.updated`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`

4. Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`

## Testing

Run the payment system tests:

```bash
# Run all tests
npm test

# Run payment-specific tests
npm run test:payment

# Run tests in watch mode
npm run test:watch
```

## Security Considerations

1. **PCI Compliance**: Never store raw card data. Use Stripe's secure vaults.
2. **Webhook Security**: Always verify webhook signatures.
3. **API Security**: All payment endpoints require authentication.
4. **Data Encryption**: Sensitive data is encrypted at rest and in transit.
5. **Rate Limiting**: Payment endpoints have rate limiting enabled.

## Error Handling

The system includes comprehensive error handling:

- **Validation Errors**: Invalid input data
- **Authentication Errors**: Missing or invalid tokens
- **Payment Errors**: Failed transactions, insufficient funds
- **Network Errors**: Gateway timeouts, connection issues
- **Webhook Errors**: Invalid signatures, processing failures

## Monitoring and Logging

- All payment transactions are logged
- Webhook events are tracked
- Failed payments trigger alerts
- Performance metrics are collected

## Marketplace Support

The system supports marketplace payments with:
- Vendor account management
- Automatic commission calculation
- Split payments to vendors
- Revenue tracking and reporting

## Future Enhancements

Planned improvements include:
- Additional payment gateways (PayPal, Square, etc.)
- Cryptocurrency support
- Buy Now, Pay Later (BNPL) options
- Advanced fraud detection
- Multi-currency support
- Recurring billing management

## Support

For issues or questions:
1. Check the logs for error details
2. Verify environment variables are set correctly
3. Test with Stripe's test cards
4. Review webhook delivery logs in Stripe Dashboard

## Development Notes

- Use Stripe test keys during development
- Test webhook endpoints with Stripe CLI
- Monitor transaction status in real-time
- Implement proper error boundaries in frontend

---

**Note**: This implementation represents Phase 1 of the payment system roadmap. Additional features and integrations will be added in subsequent phases.