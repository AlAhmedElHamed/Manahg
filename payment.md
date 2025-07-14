# Payment System Documentation - CourseFunnels Platform

## Overview

CourseFunnels currently has a foundational payment system with basic Stripe and PayPal integration. This document outlines the enhancement plan to expand into a comprehensive multi-gateway system supporting Egyptian payment methods (Fawry, Paymob) and advanced features like automated revenue sharing and multi-currency support.

### Current Implementation Status:
- ✅ Basic payment models and controllers
- ✅ Payment method management (CRUD operations)
- ✅ Mock payment processing infrastructure
- ✅ Stripe and PayPal configuration
- ✅ Basic webhook system
- ✅ Frontend payment components
- ⏳ Revenue sharing (basic MarketplaceVendor model exists)
- ❌ Fawry and Paymob integrations
- ❌ Multi-currency conversion
- ❌ Advanced fraud detection
- ❌ Automated payout system

## Current Codebase Structure

### Existing Files (Ready for Enhancement)
- **Models**: `payment.model.js`, `billing.model.js`, `schoolSubscription.model.js`, `marketplaceVendor.model.js`
- **Controllers**: `payment.controller.js`, `billing.controller.js`, `order.controller.js`
- **Routes**: `payment.routes.js`, `billing.routes.js`, `webhook.routes.js`
- **Services**: `webhook.service.js` (generic webhook handling)
- **Frontend**: `PaymentSettings.js`, `AddPaymentMethod.js`
- **Config**: Basic Stripe/PayPal configuration in `config.js`

### Files to Create
- **Services**: `stripe.service.js`, `fawry.service.js`, `paymob.service.js`, `payout.service.js`
- **Middleware**: `payment.middleware.js` (fraud detection, validation)
- **Utils**: `currency.util.js`, `payment.util.js`
- **Frontend**: Enhanced payment components for new gateways

## Supported Payment Gateways

### 1. Stripe (Primary - Worldwide)
- **Coverage**: Global payment processing
- **Methods**: Credit/debit cards, Apple Pay, Google Pay, SEPA, ACH
- **Features**: 3D Secure, fraud detection, subscriptions, marketplace payments
- **Currency Support**: 135+ currencies
- **Integration**: Full API integration with webhooks

### 2. Fawry (Egypt)
- **Coverage**: Egypt domestic payments
- **Methods**: Fawry wallet, bank cards, cash payments at Fawry locations
- **Features**: Local payment preferences, cash-to-digital conversion
- **Currency**: Egyptian Pound (EGP)
- **Integration**: API integration for online and offline payments

### 3. Paymob (Egypt & MENA)
- **Coverage**: Egypt and Middle East/North Africa region
- **Methods**: Credit/debit cards, mobile wallets, bank transfers
- **Features**: Local payment methods, installment plans
- **Currency**: EGP, USD, EUR
- **Integration**: REST API with webhook support

## Payment Architecture

### Backend Services (Node.js/Express)
```javascript
const PaymentArchitecture = {
  services: {
    PaymentProcessor: 'Main payment processing orchestrator',
    GatewayManager: 'Multi-gateway routing and failover',
    SubscriptionManager: 'Recurring payment handling',
    RefundProcessor: 'Automated refund processing',
    FraudDetection: 'Real-time fraud prevention',
    WebhookHandler: 'Payment event processing',
    RevenueSharing: 'Instructor and platform commission handling'
  },
  
  models: {
    PaymentMethod: 'User payment method storage',
    PaymentTransaction: 'Transaction records and status',
    Invoice: 'Billing and invoice management',
    MarketplaceVendor: 'Instructor revenue and payout tracking',
    SchoolSubscription: 'School billing and subscription management'
  }
}
```

### Frontend Components (React)
```javascript
const PaymentComponents = {
  PaymentForm: 'Secure payment form with validation',
  GatewaySelector: 'Payment method selection interface',
  OneClickCheckout: 'Stored payment method processing',
  PaymentStatus: 'Real-time payment status updates',
  InvoiceViewer: 'Invoice display and download',
  PayoutDashboard: 'Instructor earnings and payout management'
}
```

## Payment Flows

### 1. Platform Payments (Student Course Purchases)

#### Payment Methods Supported:
- **Stripe**: Credit/debit cards, digital wallets
- **Fawry**: Fawry wallet, cash payments, bank cards
- **Paymob**: Local cards, mobile wallets, installments

#### Process Flow:
1. Student selects course and payment method
2. Payment gateway processes transaction
3. Platform commission (10-30%) is retained
4. Instructor share (70-90%) is allocated to pending payouts
5. Transaction recorded in PaymentTransaction model
6. Course access granted upon successful payment

#### Revenue Sharing:
```javascript
const RevenueSharing = {
  platform: {
    commission: '10-30%', // Configurable per instructor/course
    fees: 'Payment gateway fees',
    taxes: 'Applicable taxes and VAT'
  },
  instructor: {
    earnings: '70-90%', // After platform commission
    payout_threshold: '$50 USD equivalent',
    payout_schedule: 'Weekly/Monthly',
    payout_methods: ['bank_transfer', 'paypal', 'fawry_wallet']
  }
}
```

### 2. Instructor Payouts

#### Payout Methods:
- **International**: Stripe Connect, PayPal, Wire Transfer
- **Egypt**: Fawry wallet, local bank transfer, Paymob wallet
- **MENA**: Paymob regional transfers

#### Payout Process:
```javascript
const PayoutProcess = {
  calculation: {
    totalEarned: 'Sum of all course sales',
    platformCommission: 'Deducted percentage',
    gatewayFees: 'Payment processing costs',
    netEarnings: 'Amount available for payout'
  },
  
  schedule: {
    frequency: 'Weekly (Fridays) or Monthly (1st)',
    minimumAmount: '$50 USD or 800 EGP',
    processingTime: '3-7 business days',
    currency: 'USD, EGP, EUR based on instructor preference'
  },
  
  tracking: {
    pendingPayout: 'Accumulated unpaid earnings',
    totalPaid: 'Historical payout total',
    lastPayoutDate: 'Most recent payout timestamp',
    payoutHistory: 'Detailed payout records'
  }
}
```

#### MarketplaceVendor Model Integration:
```javascript
// Instructor revenue tracking
marketplaceVendorSchema.methods.processPayout = function(amount, method = null) {
  const payoutAmount = Math.min(amount, this.revenue.pendingPayout);
  
  this.revenue.totalPaid += payoutAmount;
  this.revenue.pendingPayout -= payoutAmount;
  this.revenue.lastPayoutDate = new Date();
  
  return this.save();
};
```

### 3. School Subscriptions

#### Subscription Tiers:
- **Basic**: Limited teachers/students, basic features
- **Professional**: Extended limits, advanced features
- **Enterprise**: Unlimited users, custom features

#### Payment Methods for Schools:
```javascript
const SchoolPaymentMethods = {
  international: ['credit_card', 'paypal', 'bank_transfer'],
  egypt: ['fawry', 'paymob', 'bank_transfer'],
  billing_cycles: ['monthly', 'annual'],
  currencies: ['USD', 'EGP', 'EUR']
}
```

#### School Billing Process:
1. School selects subscription tier and billing cycle
2. Payment method configured (Stripe/Fawry/Paymob)
3. Automatic recurring billing on renewal date
4. Invoice generation and delivery
5. Usage tracking against subscription limits
6. Overage billing for exceeded limits

## Gateway-Specific Implementation

### Stripe Integration
```javascript
const StripeConfig = {
  features: {
    threeDSecure: true,
    fraudDetection: 'Stripe Radar',
    subscriptions: 'Stripe Billing',
    connect: 'Marketplace payments',
    webhooks: 'Real-time event handling'
  },
  
  currencies: ['USD', 'EUR', 'GBP', 'EGP', 'AED'],
  
  paymentMethods: [
    'card', 'apple_pay', 'google_pay', 
    'sepa_debit', 'ach_debit', 'klarna'
  ]
}
```

### Fawry Integration
```javascript
const FawryConfig = {
  environment: {
    sandbox: 'https://atfawry.fawrystaging.com/',
    production: 'https://atfawry.com/'
  },
  
  paymentMethods: [
    'fawry_wallet',
    'credit_card',
    'cash_collection', // Pay at Fawry locations
    'bank_transfer'
  ],
  
  features: {
    instantPayment: true,
    cashCollection: true,
    refunds: true,
    webhooks: true
  },
  
  currency: 'EGP'
}
```

### Paymob Integration
```javascript
const PaymobConfig = {
  environment: {
    sandbox: 'https://accept.paymobsolutions.com/api/',
    production: 'https://accept.paymob.com/api/'
  },
  
  paymentMethods: [
    'credit_card',
    'mobile_wallet',
    'bank_installments',
    'cash_collection',
    'bank_transfer'
  ],
  
  features: {
    installments: true,
    mobileWallets: ['vodafone_cash', 'orange_money', 'etisalat_cash'],
    multiCurrency: true,
    webhooks: true
  },
  
  currencies: ['EGP', 'USD', 'EUR']
}
```

## Security & Compliance

### Data Protection
- **PCI DSS Level 1**: Compliance for card data handling
- **Tokenization**: Secure payment method storage
- **Encryption**: End-to-end payment data encryption
- **3D Secure**: Strong Customer Authentication (SCA)

### Fraud Prevention
- **Stripe Radar**: Machine learning fraud detection
- **Velocity Checks**: Transaction frequency monitoring
- **Geolocation**: IP and billing address verification
- **Device Fingerprinting**: Suspicious device detection

### Regional Compliance
- **Egypt**: Central Bank of Egypt regulations
- **EU**: PSD2 and GDPR compliance
- **Global**: Anti-money laundering (AML) checks

## Currency & Localization

### Multi-Currency Support
```javascript
const CurrencyConfig = {
  primary: 'USD',
  supported: ['USD', 'EGP', 'EUR', 'GBP', 'AED', 'SAR'],
  
  conversion: {
    provider: 'exchangerate-api.com',
    updateFrequency: 'hourly',
    fallback: 'cached_rates'
  },
  
  display: {
    format: 'locale-specific',
    precision: 2,
    symbol_position: 'currency-dependent'
  }
}
```

### Regional Preferences
- **Egypt**: EGP primary, Fawry/Paymob preferred
- **MENA**: USD/local currency, Paymob integration
- **International**: USD primary, Stripe preferred
- **Europe**: EUR support, SEPA payments

## API Endpoints

### Current Payment Management Endpoints (Implemented)
```
POST   /api/payments/methods          # Add payment method ✅
GET    /api/payments/methods          # List payment methods ✅
PUT    /api/payments/methods/:id      # Update payment method ✅
DELETE /api/payments/methods/:id      # Remove payment method (soft delete) ✅
POST   /api/payments/process          # Process payment (mock implementation) ⏳
GET    /api/payments/history          # Payment history ✅
```

### Enhanced Payment Endpoints (To Be Implemented)
```
POST   /api/payments/process/stripe   # Enhanced Stripe processing
POST   /api/payments/process/fawry    # Fawry payment processing
POST   /api/payments/process/paymob   # Paymob payment processing
POST   /api/payments/refund           # Process refunds
GET    /api/payments/analytics        # Payment analytics
PUT    /api/payments/methods/:id/default # Set default payment method
```

### Instructor Payouts
```
GET    /api/instructor/earnings       # Earnings dashboard
POST   /api/instructor/payout/request # Request payout
GET    /api/instructor/payout/history # Payout history
PUT    /api/instructor/payout/method  # Update payout method
```

### School Billing
```
GET    /api/school/subscription       # Current subscription
POST   /api/school/subscription       # Create/update subscription
GET    /api/school/invoices           # Invoice history
POST   /api/school/payment            # Process subscription payment
```

### Webhooks
```
POST   /api/webhooks/stripe           # Stripe webhook handler
POST   /api/webhooks/fawry            # Fawry webhook handler
POST   /api/webhooks/paymob           # Paymob webhook handler
```

## Database Schema

### Current Payment Models (Implemented)
```javascript
// PaymentMethod Schema ✅ Implemented
{
  user: ObjectId, // ✅
  type: ['card', 'paypal', 'bank_transfer', 'crypto', 'other'], // ✅
  gateway: ['stripe', 'paypal', 'fawry', 'paymob'], // ⏳ Fawry/Paymob not implemented
  gatewayPaymentMethodId: String, // ✅ stripe_pm_xxx, fawry_xxx, paymob_xxx
  isDefault: Boolean, // ✅
  isActive: Boolean, // ✅
  metadata: Mixed, // ✅
  createdAt: Date, // ✅
  updatedAt: Date // ✅
}

// PaymentTransaction Schema ⏳ Basic structure exists, needs enhancement
{
  user: ObjectId, // ✅
  amount: Number, // ✅
  currency: String, // ⏳ Basic support, multi-currency needs implementation
  status: ['pending', 'processing', 'completed', 'failed', 'refunded'], // ✅
  paymentMethod: ObjectId, // ✅
  paymentType: ['one_time', 'subscription', 'installment'], // ⏳ Basic support
  items: [{ type, itemId, name, quantity, unitPrice, totalPrice }], // ⏳ Needs implementation
  gatewayTransactionId: String, // ✅
  gatewayResponse: Mixed, // ✅
  refunds: [{ amount, reason, status, gatewayRefundId }] // ❌ Needs implementation
}
```

### Revenue Sharing Models
```javascript
// MarketplaceVendor Schema (Instructor) ✅ Basic model exists, needs enhancement
{
  user: ObjectId, // ✅
  revenue: {
    totalEarned: Number, // ✅ Basic tracking
    totalPaid: Number, // ⏳ Needs automated payout integration
    pendingPayout: Number, // ⏳ Needs real-time calculation
    commissionRate: Number, // ⏳ Platform commission % - needs implementation
    lastPayoutDate: Date // ⏳ Needs payout system integration
  },
  payoutMethod: {
    type: ['stripe_connect', 'paypal', 'bank_transfer', 'fawry_wallet'], // ❌ Needs implementation
    details: Object // ❌ Needs implementation
  },
  isActive: Boolean, // ✅
  createdAt: Date, // ✅
  updatedAt: Date // ✅
}
```

### School Billing Models
```javascript
// SchoolSubscription Schema ✅ Basic model exists, needs enhancement
{
  school: ObjectId, // ✅
  tier: ObjectId, // ✅ References subscription tiers
  status: ['active', 'canceled', 'expired', 'past_due', 'trialing'], // ✅
  paymentMethod: ['credit_card', 'paypal', 'bank_transfer', 'fawry', 'paymob'], // ⏳ Fawry/Paymob integration needed
  billingCycle: ['monthly', 'annual'], // ✅
  price: Number, // ✅
  currency: String, // ⏳ Multi-currency support needed
  limits: { maxTeachers, maxStudents, maxCourses, maxStorage }, // ✅
  usage: { currentTeachers, currentStudents, currentCourses, currentStorage }, // ⏳ Real-time tracking needed
  invoices: [{ invoiceNumber, amount, status, issuedDate, dueDate, paidDate }], // ⏳ Automated invoice generation needed
  createdAt: Date, // ✅
  updatedAt: Date // ✅
}

// Billing Schema ✅ Basic billing model exists
{
  user: ObjectId, // ✅
  school: ObjectId, // ✅
  amount: Number, // ✅
  currency: String, // ⏳ Multi-currency support needed
  status: ['pending', 'paid', 'overdue', 'canceled'], // ✅
  dueDate: Date, // ✅
  paidDate: Date, // ✅
  paymentMethod: ObjectId, // ✅
  invoiceNumber: String, // ✅
  items: [Object] // ⏳ Detailed line items needed
}
```

## Error Handling & Monitoring

### Payment Failures
```javascript
const ErrorHandling = {
  cardDeclined: {
    action: 'Retry with different payment method',
    notification: 'Email + in-app notification',
    fallback: 'Alternative payment gateway'
  },
  
  gatewayTimeout: {
    action: 'Automatic retry with exponential backoff',
    maxRetries: 3,
    fallback: 'Switch to backup gateway'
  },
  
  fraudDetection: {
    action: 'Manual review required',
    notification: 'Admin alert',
    userAction: 'Additional verification'
  }
}
```

### Monitoring & Analytics
- **Success Rates**: Per gateway and payment method
- **Processing Times**: Average transaction duration
- **Revenue Metrics**: Daily/monthly revenue tracking
- **Payout Analytics**: Instructor earnings and payout efficiency
- **Subscription Health**: School subscription metrics and churn

## Implementation Roadmap

### Phase 1: Enhanced Stripe Integration (Weeks 1-2)
**Building on existing foundation:**
- Enhance existing Stripe integration with real processing (currently mock)
- Implement Stripe Connect for marketplace payments
- Add 3D Secure authentication
- Enhance existing webhook handling for payment events
- Improve error handling and retry logic

### Phase 2: Egyptian Payment Gateways (Weeks 3-4) ✅
**New implementations:**
- Create Fawry service integration (new) ✅
- Create Paymob service integration (new) ✅
- Build currency conversion system ✅
- Add regional payment preferences to existing UI ✅
- Extend existing payment method types to include Fawry/Paymob ✅

### Phase 3: Revenue Sharing Enhancement (Weeks 5-6)
**Building on existing MarketplaceVendor model:**
- Enhance existing `processPayout` method with real gateway integration
- Build automated payout scheduling system
- Create instructor earnings dashboard (extend existing components)
- Implement commission calculation engine
- Add payout method management to existing payment settings

### Phase 4: School Billing Enhancement (Weeks 7-8)
**Building on existing billing and subscription models:**
- Enhance existing SchoolSubscription model with advanced features
- Improve existing Invoice model with automation
- Add usage tracking to existing school analytics
- Implement overage billing logic
- Add multi-currency support to existing billing system

### Phase 5: Advanced Features (Weeks 9-10)
**New advanced capabilities:**
- Implement fraud detection system (extend existing transaction monitoring)
- Create payment analytics dashboard (integrate with existing analytics)
- Build automated reconciliation system
- Optimize existing payment processing performance
- Add advanced reporting to existing payment history

### Phase 6: Testing & Deployment (Weeks 11-12)
**Quality assurance and deployment:**
- Extend existing test coverage for new payment features
- Security audit of payment integrations
- Performance testing of payment flows
- Gradual rollout of new payment methods
- Production deployment with feature flags

### Phase 7: Funnel-Specific Payment Integration Enhancement (Weeks 13-14)
**Advanced payment gateway integration for sales funnels:**

#### **Week 13: Enhanced Payment Gateways for Funnels**
**Task 13.1: Advanced Stripe Integration for Funnels (Days 61-63)**
- Subtask 13.1.1: Implement Stripe Payment Intents with 3D Secure for funnel checkouts
- Subtask 13.1.2: Add Stripe Connect for marketplace functionality in funnels
- Subtask 13.1.3: Integrate Stripe Radar for fraud prevention in funnel payments
- Subtask 13.1.4: Implement Stripe Billing for subscription funnels
- **Deliverable**: Advanced Stripe payment system for funnels

**Task 13.2: Enhanced Security and Compliance for Funnels (Days 64-65)**
- Subtask 13.2.1: Implement PCI DSS Level 1 compliance for funnel payments
- Subtask 13.2.2: Add tokenization for stored payment methods in funnels
- Subtask 13.2.3: Create fraud detection algorithms for funnel transactions
- Subtask 13.2.4: Implement payment audit logging for funnel activities
- **Deliverable**: Enterprise-grade payment security for funnels

#### **Week 14: Enhanced Payment Features for Funnels**
**Task 14.1: Payment Flow Optimization for Funnels (Days 66-68)**
- Subtask 14.1.1: Optimize checkout flow for funnel conversions
- Subtask 14.1.2: Implement one-click payment for returning customers ✅
- Subtask 14.1.3: Add payment method validation and error handling ✅
- Subtask 14.1.4: Create payment success/failure handling for funnels ✅
- **Deliverable**: Optimized payment experience for funnels

**Task 14.2: Payment Analytics and Tracking for Funnels (Days 69-70)**
- Subtask 14.2.1: Implement funnel-specific payment conversion tracking ✅
- Subtask 14.2.2: Add payment abandonment analytics ✅
- Subtask 14.2.3: Create payment method performance metrics ✅
- Subtask 14.2.4: Build payment revenue attribution for funnels ✅
- **Deliverable**: Comprehensive payment analytics for funnels ✅

**Phase 7 Deliverables**:
- Enhanced payment processing system for sales funnels
- Optimized checkout flow with improved conversion rates
- PCI DSS compliant payment processing system for sales funnels
- Comprehensive payment analytics and conversion tracking

## Configuration & Environment Variables

### Current Environment Variables (backend/config/config.js)
```bash
# Currently Configured
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
```

### Additional Environment Variables Needed
```bash
# Stripe Enhancements
STRIPE_PUBLIC_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_CONNECT_CLIENT_ID=ca_xxx

# Fawry Configuration (New)
FAWRY_MERCHANT_CODE=xxx
FAWRY_SECURITY_KEY=xxx
FAWRY_ENVIRONMENT=production # or sandbox
FAWRY_WEBHOOK_SECRET=xxx

# Paymob Configuration (New)
PAYMOB_API_KEY=xxx
PAYMOB_INTEGRATION_ID=xxx
PAYMOB_HMAC_SECRET=xxx
PAYMOB_ENVIRONMENT=production # or sandbox

# Currency & Localization
DEFAULT_CURRENCY=USD
EXCHANGE_RATE_API_KEY=xxx
SUPPORTED_CURRENCIES=USD,EGP,EUR,GBP,AED

# Revenue Sharing
DEFAULT_PLATFORM_COMMISSION=15 # percentage
MINIMUM_PAYOUT_AMOUNT=50 # USD
PAYOUT_SCHEDULE=weekly # weekly or monthly
```

## Testing & Quality Assurance

### Test Coverage
- Unit tests for payment processing logic
- Integration tests for gateway APIs
- End-to-end payment flow testing
- Security penetration testing
- Load testing for high-volume transactions

### Test Environments
- **Sandbox**: Stripe test mode, Fawry staging, Paymob sandbox
- **Staging**: Production-like environment with test data
- **Production**: Live payment processing

## Next Steps for Development

### Immediate Priorities (Week 1-2)
1. **Enhance Stripe Integration**
   - Replace mock payment processing in `payment.controller.js` with real Stripe API calls
   - Create `backend/services/stripe.service.js` for Stripe-specific operations
   - Implement Stripe Connect for marketplace payments
   - Add proper webhook handling for Stripe events

2. **Improve Existing Models**
   - Enhance `PaymentTransaction` model with proper refund support
   - Add commission calculation to `MarketplaceVendor` model
   - Implement real-time usage tracking in `SchoolSubscription` model

### Medium-term Goals (Week 3-6)
1. **Egyptian Payment Gateways** ✅
   - Create `backend/services/fawry.service.js` ✅
   - Create `backend/services/paymob.service.js` ✅
   - Extend frontend components to support new gateways ✅

2. **Revenue Sharing System**
   - Build automated payout system using existing `processPayout` method
   - Create instructor earnings dashboard
   - Implement commission calculation engine

### Long-term Enhancements (Week 7+)
1. **Advanced Features**
   - Multi-currency conversion system
   - Fraud detection middleware
   - Advanced payment analytics
   - Automated reconciliation

## Support & Documentation

### User Guides
- Student payment guide
- Instructor payout setup
- School billing management
- Troubleshooting common issues

### Developer Documentation
- API reference
- Webhook implementation
- Gateway integration guides
- Security best practices

### Support Contacts
- Technical support: tech@coursefunnels.com
- Business inquiries: business@coursefunnels.com
- Emergency payment issues: +20-xxx-xxx-xxxx

### External Documentation
- [Stripe Documentation](https://stripe.com/docs)
- [Fawry API Documentation](https://developer.fawry.com/)
- [Paymob API Documentation](https://docs.paymob.com/)
- [PayPal Developer Documentation](https://developer.paypal.com/)

---

*This documentation covers the comprehensive payment system for CourseFunnels, supporting global and regional payment preferences while maintaining security, compliance, and optimal user experience.*