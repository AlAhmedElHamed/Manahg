# One-Click Payment Feature Documentation

## Overview

The one-click payment feature enables returning customers to make purchases instantly using their saved default payment method, significantly reducing checkout friction and improving conversion rates.

## Implementation

### Backend Components

#### Controllers
- **File**: `backend/controllers/payment.controller.js`
- **Functions**:
  - `oneClickPayment()`: Processes one-click payments for eligible users
  - `checkOneClickEligibility()`: Determines user eligibility for one-click payments

#### Routes
- **File**: `backend/routes/payment.routes.js`
- **Endpoints**:
  - `POST /api/payment/one-click`: Process one-click payment
  - `GET /api/payment/one-click/eligibility`: Check eligibility

#### Models
- **File**: `backend/models/user.model.js`
- **New Field**: `lastSuccessfulPayment` (Date) - Tracks user's last successful payment

### Eligibility Criteria

A user is eligible for one-click payments if:
1. They have a default payment method saved
2. They have made at least one successful payment in the last 30 days
3. Their account is in good standing

### API Documentation

#### Check One-Click Eligibility

**Endpoint**: `GET /api/payment/one-click/eligibility`

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Response**:
```json
{
  "success": true,
  "eligible": true,
  "defaultPaymentMethod": {
    "_id": "pm_123",
    "type": "credit_card",
    "lastFour": "4242",
    "expiryDate": "12/25"
  },
  "reason": null
}
```

**Ineligible Response**:
```json
{
  "success": true,
  "eligible": false,
  "defaultPaymentMethod": null,
  "reason": "No default payment method found"
}
```

#### Process One-Click Payment

**Endpoint**: `POST /api/payment/one-click`

**Headers**:
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "amount": 50.00,
  "currency": "USD",
  "description": "Course purchase",
  "metadata": {
    "courseId": "course_123",
    "type": "course_purchase"
  }
}
```

**Success Response**:
```json
{
  "success": true,
  "message": "One-click payment processed successfully",
  "paymentIntent": {
    "id": "pi_oneclick123",
    "status": "succeeded",
    "amount": 5000,
    "currency": "usd"
  },
  "transaction": {
    "id": "trans_123",
    "status": "completed",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

**Error Response**:
```json
{
  "success": false,
  "message": "User is not eligible for one-click payments"
}
```

### Security Features

1. **Authentication**: All endpoints require valid JWT authentication
2. **Eligibility Validation**: Strict checks before processing payments
3. **Rate Limiting**: Prevents abuse of one-click functionality
4. **Transaction Logging**: All one-click payments are logged for audit
5. **Fraud Detection**: Integration with Stripe's fraud detection

### Testing

#### Test File
- **Location**: `backend/tests/one-click-payment.test.js`
- **Coverage**: 
  - Eligible user payment processing
  - Ineligible user rejection
  - Eligibility checking
  - Error handling
  - Authentication requirements

#### Running Tests
```bash
cd backend
node_modules\.bin\jest tests/one-click-payment.test.js
```

### Usage Examples

#### Frontend Integration

```javascript
// Check if user is eligible for one-click payment
const checkEligibility = async () => {
  try {
    const response = await fetch('/api/payment/one-click/eligibility', {
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    
    if (data.eligible) {
      // Show one-click payment button
      showOneClickButton(data.defaultPaymentMethod);
    } else {
      // Show regular checkout
      showRegularCheckout();
    }
  } catch (error) {
    console.error('Error checking eligibility:', error);
  }
};

// Process one-click payment
const processOneClickPayment = async (amount, description) => {
  try {
    const response = await fetch('/api/payment/one-click', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: amount,
        currency: 'USD',
        description: description,
        metadata: {
          courseId: courseId,
          type: 'course_purchase'
        }
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      // Payment successful
      showSuccessMessage('Payment processed successfully!');
      redirectToThankYouPage();
    } else {
      // Payment failed
      showErrorMessage(data.message);
    }
  } catch (error) {
    console.error('Error processing payment:', error);
    showErrorMessage('Payment processing failed. Please try again.');
  }
};
```

### Performance Considerations

1. **Database Queries**: Optimized queries for user and payment method lookup
2. **Caching**: User eligibility can be cached for short periods
3. **Async Processing**: Non-critical operations (logging, analytics) are handled asynchronously
4. **Error Handling**: Graceful degradation to regular checkout on failures

### Monitoring and Analytics

#### Key Metrics to Track
- One-click payment success rate
- Conversion rate improvement
- Average checkout time reduction
- User adoption rate
- Failed payment reasons

#### Logging
- All one-click payment attempts are logged
- Eligibility checks are tracked
- Performance metrics are recorded

### Future Enhancements

1. **Biometric Authentication**: Support for fingerprint/face recognition
2. **Smart Recommendations**: AI-powered payment method suggestions
3. **Multi-Device Sync**: Sync one-click settings across devices
4. **Advanced Fraud Detection**: Machine learning-based fraud prevention
5. **Subscription One-Click**: One-click for subscription renewals
6. **Mobile Wallet Integration**: Apple Pay, Google Pay one-click support

### Troubleshooting

#### Common Issues

1. **User Not Eligible**
   - Check if user has default payment method
   - Verify recent successful payment history
   - Ensure account is active

2. **Payment Fails**
   - Check payment method validity
   - Verify sufficient funds
   - Check for card restrictions

3. **Authentication Errors**
   - Verify JWT token validity
   - Check token expiration
   - Ensure proper authorization headers

#### Debug Commands

```bash
# Check user payment methods
node -e "const User = require('./models/user.model'); User.findById('user_id').then(u => console.log(u.paymentMethods));"

# Check recent transactions
node -e "const Transaction = require('./models/transaction.model'); Transaction.find({user: 'user_id'}).sort({createdAt: -1}).limit(5).then(console.log);"
```

### Compliance and Legal

- **PCI DSS**: All payment data handling complies with PCI DSS standards
- **GDPR**: User consent is obtained for storing payment preferences
- **Data Retention**: Payment method data is retained according to legal requirements
- **Audit Trail**: Complete audit trail for all one-click transactions

---

**Last Updated**: January 2024
**Version**: 1.0.0
**Maintainer**: Development Team