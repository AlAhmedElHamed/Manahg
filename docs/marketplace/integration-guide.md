# Marketplace Integration Guide

## Overview

This guide provides comprehensive information for developers and administrators on integrating with the CourseFunnels Marketplace. Whether you're building custom integrations, developing marketplace items, or implementing marketplace functionality in your applications, this guide covers all technical aspects.

## Architecture Overview

### System Components

```
Marketplace Architecture
├── Frontend (React)
│   ├── Marketplace Components
│   ├── Search & Discovery
│   ├── Checkout Process
│   └── Seller Dashboard
├── Backend (Node.js/Express)
│   ├── Marketplace API
│   ├── Payment Processing
│   ├── File Management
│   └── Analytics Engine
├── Database Layer
│   ├── MongoDB (Product Catalog)
│   ├── PostgreSQL (Transactions)
│   └── Redis (Caching)
└── External Services
    ├── Payment Gateways
    ├── File Storage (AWS S3)
    ├── Search Engine (Elasticsearch)
    └── CDN (CloudFront)
```

### Data Models

#### MarketplaceItem Schema
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  category: {
    primary: String, // 'learning-content', 'tools-integrations', 'design-assets', 'services'
    secondary: String,
    tags: [String]
  },
  vendor: {
    id: ObjectId,
    name: String,
    verified: Boolean,
    rating: Number
  },
  pricing: {
    model: String, // 'one-time', 'subscription', 'freemium'
    amount: Number,
    currency: String,
    discounts: [DiscountSchema]
  },
  content: {
    type: String, // 'digital-download', 'service', 'integration'
    files: [FileSchema],
    requirements: [String],
    compatibility: [String]
  },
  metadata: {
    downloads: Number,
    rating: Number,
    reviews: Number,
    featured: Boolean,
    status: String // 'active', 'pending', 'suspended'
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### MarketplaceVendor Schema
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  businessInfo: {
    name: String,
    description: String,
    website: String,
    logo: String
  },
  verification: {
    status: String, // 'pending', 'verified', 'rejected'
    documents: [String],
    verifiedAt: Date
  },
  analytics: {
    totalSales: Number,
    totalRevenue: Number,
    averageRating: Number,
    responseTime: Number
  },
  settings: {
    paymentInfo: PaymentInfoSchema,
    notifications: NotificationSchema,
    policies: PolicySchema
  },
  createdAt: Date,
  updatedAt: Date
}
```

## API Integration

### Authentication

All marketplace API endpoints require authentication using JWT tokens:

```javascript
// Request headers
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Core API Endpoints

#### Marketplace Browsing

```javascript
// Get marketplace home page data
GET /api/marketplace/home

// Search marketplace items
GET /api/marketplace/search?q={query}&category={category}&page={page}

// Get item details
GET /api/marketplace/items/{itemId}

// Get items by category
GET /api/marketplace/categories/{categoryId}/items
```

#### Vendor Management

```javascript
// Get vendor profile
GET /api/marketplace/vendors/{vendorId}

// Update vendor profile
PUT /api/marketplace/vendors/{vendorId}

// Get vendor listings
GET /api/marketplace/vendors/{vendorId}/items

// Get vendor analytics
GET /api/marketplace/vendors/{vendorId}/analytics
```

#### Item Management

```javascript
// Create new marketplace item
POST /api/marketplace/items

// Update marketplace item
PUT /api/marketplace/items/{itemId}

// Delete marketplace item
DELETE /api/marketplace/items/{itemId}

// Upload item files
POST /api/marketplace/items/{itemId}/files
```

#### Purchase and Downloads

```javascript
// Create purchase order
POST /api/marketplace/orders

// Get purchase history
GET /api/marketplace/orders

// Download purchased item
GET /api/marketplace/downloads/{downloadId}

// Get download links
GET /api/marketplace/orders/{orderId}/downloads
```

### API Response Format

```javascript
// Success Response
{
  "success": true,
  "data": {
    // Response data
  },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}

// Error Response
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "title",
      "issue": "Title is required"
    }
  }
}
```

## Frontend Integration

### React Components

The marketplace provides reusable React components for integration:

#### MarketplaceHome Component
```jsx
import { MarketplaceHome } from '@coursefunnels/marketplace';

function App() {
  return (
    <MarketplaceHome
      onItemClick={handleItemClick}
      onCategorySelect={handleCategorySelect}
      featuredItems={featuredItems}
    />
  );
}
```

#### MarketplaceSearch Component
```jsx
import { MarketplaceSearch } from '@coursefunnels/marketplace';

function SearchPage() {
  return (
    <MarketplaceSearch
      query={searchQuery}
      filters={searchFilters}
      onResultClick={handleResultClick}
      onFilterChange={handleFilterChange}
    />
  );
}
```

#### MarketplaceItemDetail Component
```jsx
import { MarketplaceItemDetail } from '@coursefunnels/marketplace';

function ItemPage({ itemId }) {
  return (
    <MarketplaceItemDetail
      itemId={itemId}
      onPurchase={handlePurchase}
      onAddToCart={handleAddToCart}
      onReview={handleReview}
    />
  );
}
```

### State Management

The marketplace uses Redux for state management:

```javascript
// Marketplace Redux Store Structure
{
  marketplace: {
    items: {
      list: [],
      current: null,
      loading: false,
      error: null
    },
    search: {
      query: '',
      filters: {},
      results: [],
      loading: false
    },
    cart: {
      items: [],
      total: 0,
      currency: 'USD'
    },
    vendor: {
      profile: null,
      listings: [],
      analytics: null
    }
  }
}
```

### Custom Hooks

```javascript
// useMarketplace hook
import { useMarketplace } from '@coursefunnels/marketplace';

function MyComponent() {
  const {
    items,
    loading,
    error,
    searchItems,
    getItemDetails,
    purchaseItem
  } = useMarketplace();

  // Component logic
}

// useVendor hook
import { useVendor } from '@coursefunnels/marketplace';

function VendorDashboard() {
  const {
    profile,
    listings,
    analytics,
    updateProfile,
    createListing,
    getAnalytics
  } = useVendor();

  // Vendor dashboard logic
}
```

## Payment Integration

### Supported Payment Gateways

#### Stripe Integration
```javascript
// Stripe payment processing
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Create payment intent
const paymentIntent = await stripe.paymentIntents.create({
  amount: orderTotal * 100, // Amount in cents
  currency: 'usd',
  metadata: {
    orderId: order._id.toString(),
    vendorId: vendor._id.toString()
  }
});

// Handle webhook events
app.post('/webhook/stripe', (req, res) => {
  const event = req.body;
  
  switch (event.type) {
    case 'payment_intent.succeeded':
      handlePaymentSuccess(event.data.object);
      break;
    case 'payment_intent.payment_failed':
      handlePaymentFailure(event.data.object);
      break;
  }
  
  res.json({ received: true });
});
```

#### PayPal Integration
```javascript
// PayPal payment processing
const paypal = require('@paypal/checkout-server-sdk');

// Create PayPal order
const request = new paypal.orders.OrdersCreateRequest();
request.prefer("return=representation");
request.requestBody({
  intent: 'CAPTURE',
  purchase_units: [{
    amount: {
      currency_code: 'USD',
      value: orderTotal.toString()
    },
    description: `Marketplace purchase - Order #${orderId}`
  }]
});

const order = await client.execute(request);
```

### Revenue Sharing

```javascript
// Revenue sharing calculation
function calculateRevenueSplit(saleAmount, vendorTier) {
  const platformFees = {
    standard: 0.15,    // 15% for standard vendors
    verified: 0.12,    // 12% for verified vendors
    premium: 0.10,     // 10% for premium vendors
    enterprise: 0.08   // 8% for enterprise vendors
  };
  
  const platformFee = saleAmount * platformFees[vendorTier];
  const vendorRevenue = saleAmount - platformFee;
  
  return {
    saleAmount,
    platformFee,
    vendorRevenue,
    feePercentage: platformFees[vendorTier]
  };
}
```

## File Management

### File Upload and Storage

```javascript
// AWS S3 file upload
const AWS = require('aws-sdk');
const s3 = new AWS.S3();

// Upload marketplace item files
async function uploadMarketplaceFile(file, itemId, vendorId) {
  const key = `marketplace/${vendorId}/${itemId}/${file.originalname}`;
  
  const uploadParams = {
    Bucket: process.env.S3_MARKETPLACE_BUCKET,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
    Metadata: {
      itemId: itemId.toString(),
      vendorId: vendorId.toString(),
      uploadedAt: new Date().toISOString()
    }
  };
  
  const result = await s3.upload(uploadParams).promise();
  return result.Location;
}

// Generate secure download URLs
async function generateDownloadUrl(fileKey, expiresIn = 3600) {
  const params = {
    Bucket: process.env.S3_MARKETPLACE_BUCKET,
    Key: fileKey,
    Expires: expiresIn
  };
  
  return s3.getSignedUrl('getObject', params);
}
```

### File Security and Access Control

```javascript
// Verify purchase before allowing download
async function verifyDownloadAccess(userId, fileId) {
  const purchase = await Purchase.findOne({
    userId,
    'items.files': fileId,
    status: 'completed'
  });
  
  if (!purchase) {
    throw new Error('Access denied: File not purchased');
  }
  
  // Check download limits
  const downloadCount = await Download.countDocuments({
    userId,
    fileId,
    createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
  });
  
  if (downloadCount >= 5) {
    throw new Error('Download limit exceeded');
  }
  
  return true;
}
```

## Search Integration

### Elasticsearch Configuration

```javascript
// Elasticsearch index mapping
const marketplaceMapping = {
  properties: {
    title: {
      type: 'text',
      analyzer: 'standard',
      fields: {
        keyword: { type: 'keyword' }
      }
    },
    description: {
      type: 'text',
      analyzer: 'standard'
    },
    category: {
      properties: {
        primary: { type: 'keyword' },
        secondary: { type: 'keyword' },
        tags: { type: 'keyword' }
      }
    },
    vendor: {
      properties: {
        name: { type: 'keyword' },
        verified: { type: 'boolean' },
        rating: { type: 'float' }
      }
    },
    pricing: {
      properties: {
        amount: { type: 'float' },
        currency: { type: 'keyword' },
        model: { type: 'keyword' }
      }
    },
    metadata: {
      properties: {
        downloads: { type: 'integer' },
        rating: { type: 'float' },
        reviews: { type: 'integer' },
        featured: { type: 'boolean' }
      }
    }
  }
};
```

### Search Query Implementation

```javascript
// Advanced marketplace search
async function searchMarketplace(query, filters, sort, page = 1, limit = 20) {
  const searchBody = {
    query: {
      bool: {
        must: [
          {
            multi_match: {
              query: query,
              fields: ['title^3', 'description^2', 'category.tags'],
              type: 'best_fields',
              fuzziness: 'AUTO'
            }
          }
        ],
        filter: []
      }
    },
    sort: [],
    from: (page - 1) * limit,
    size: limit,
    aggs: {
      categories: {
        terms: { field: 'category.primary' }
      },
      price_ranges: {
        range: {
          field: 'pricing.amount',
          ranges: [
            { to: 10 },
            { from: 10, to: 50 },
            { from: 50, to: 100 },
            { from: 100 }
          ]
        }
      }
    }
  };
  
  // Apply filters
  if (filters.category) {
    searchBody.query.bool.filter.push({
      term: { 'category.primary': filters.category }
    });
  }
  
  if (filters.priceRange) {
    searchBody.query.bool.filter.push({
      range: {
        'pricing.amount': {
          gte: filters.priceRange.min,
          lte: filters.priceRange.max
        }
      }
    });
  }
  
  // Apply sorting
  switch (sort) {
    case 'popularity':
      searchBody.sort.push({ 'metadata.downloads': { order: 'desc' } });
      break;
    case 'rating':
      searchBody.sort.push({ 'metadata.rating': { order: 'desc' } });
      break;
    case 'price_low':
      searchBody.sort.push({ 'pricing.amount': { order: 'asc' } });
      break;
    case 'price_high':
      searchBody.sort.push({ 'pricing.amount': { order: 'desc' } });
      break;
    default:
      searchBody.sort.push({ _score: { order: 'desc' } });
  }
  
  const result = await elasticsearch.search({
    index: 'marketplace_items',
    body: searchBody
  });
  
  return {
    items: result.body.hits.hits.map(hit => hit._source),
    total: result.body.hits.total.value,
    aggregations: result.body.aggregations
  };
}
```

## Analytics Integration

### Tracking Events

```javascript
// Analytics event tracking
class MarketplaceAnalytics {
  static async trackEvent(eventType, data) {
    const event = {
      type: eventType,
      timestamp: new Date(),
      data: data,
      sessionId: data.sessionId,
      userId: data.userId
    };
    
    // Store in database
    await AnalyticsEvent.create(event);
    
    // Send to external analytics services
    if (process.env.GOOGLE_ANALYTICS_ID) {
      await this.sendToGoogleAnalytics(event);
    }
  }
  
  static async trackItemView(itemId, userId, sessionId) {
    await this.trackEvent('item_view', {
      itemId,
      userId,
      sessionId
    });
  }
  
  static async trackPurchase(orderId, items, total, userId) {
    await this.trackEvent('purchase', {
      orderId,
      items,
      total,
      userId
    });
  }
  
  static async trackSearch(query, filters, results, userId) {
    await this.trackEvent('search', {
      query,
      filters,
      resultCount: results.length,
      userId
    });
  }
}
```

### Vendor Analytics

```javascript
// Generate vendor analytics reports
async function generateVendorAnalytics(vendorId, dateRange) {
  const startDate = new Date(dateRange.start);
  const endDate = new Date(dateRange.end);
  
  // Sales analytics
  const salesData = await Order.aggregate([
    {
      $match: {
        vendorId: new ObjectId(vendorId),
        createdAt: { $gte: startDate, $lte: endDate },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        },
        totalSales: { $sum: '$total' },
        orderCount: { $sum: 1 },
        averageOrderValue: { $avg: '$total' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
  ]);
  
  // Item performance
  const itemPerformance = await Order.aggregate([
    {
      $match: {
        vendorId: new ObjectId(vendorId),
        createdAt: { $gte: startDate, $lte: endDate }
      }
    },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.itemId',
        totalSales: { $sum: '$items.price' },
        quantity: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
      }
    },
    { $sort: { revenue: -1 } },
    { $limit: 10 }
  ]);
  
  return {
    salesData,
    itemPerformance,
    summary: {
      totalRevenue: salesData.reduce((sum, day) => sum + day.totalSales, 0),
      totalOrders: salesData.reduce((sum, day) => sum + day.orderCount, 0),
      averageOrderValue: salesData.reduce((sum, day) => sum + day.averageOrderValue, 0) / salesData.length
    }
  };
}
```

## Webhook Integration

### Webhook Events

```javascript
// Webhook event types
const WEBHOOK_EVENTS = {
  ITEM_PURCHASED: 'item.purchased',
  ITEM_DOWNLOADED: 'item.downloaded',
  VENDOR_VERIFIED: 'vendor.verified',
  REVIEW_SUBMITTED: 'review.submitted',
  REFUND_PROCESSED: 'refund.processed'
};

// Webhook delivery system
class WebhookService {
  static async deliverWebhook(event, vendorId) {
    const vendor = await Vendor.findById(vendorId);
    
    if (!vendor.webhookUrl) {
      return;
    }
    
    const payload = {
      event: event.type,
      data: event.data,
      timestamp: event.timestamp,
      signature: this.generateSignature(event, vendor.webhookSecret)
    };
    
    try {
      await axios.post(vendor.webhookUrl, payload, {
        headers: {
          'Content-Type': 'application/json',
          'X-Marketplace-Signature': payload.signature
        },
        timeout: 10000
      });
      
      await WebhookDelivery.create({
        vendorId,
        event: event.type,
        status: 'delivered',
        deliveredAt: new Date()
      });
    } catch (error) {
      await WebhookDelivery.create({
        vendorId,
        event: event.type,
        status: 'failed',
        error: error.message,
        attemptedAt: new Date()
      });
    }
  }
  
  static generateSignature(event, secret) {
    const crypto = require('crypto');
    const payload = JSON.stringify(event);
    return crypto.createHmac('sha256', secret).update(payload).digest('hex');
  }
}
```

## Testing

### Unit Tests

```javascript
// Jest test example for marketplace API
describe('Marketplace API', () => {
  describe('GET /api/marketplace/items', () => {
    it('should return paginated marketplace items', async () => {
      const response = await request(app)
        .get('/api/marketplace/items')
        .query({ page: 1, limit: 10 })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(10);
      expect(response.body.pagination).toMatchObject({
        page: 1,
        limit: 10,
        total: expect.any(Number),
        pages: expect.any(Number)
      });
    });
  });
  
  describe('POST /api/marketplace/orders', () => {
    it('should create a new order', async () => {
      const orderData = {
        items: [{ itemId: 'item123', quantity: 1 }],
        paymentMethod: 'stripe'
      };
      
      const response = await request(app)
        .post('/api/marketplace/orders')
        .set('Authorization', `Bearer ${userToken}`)
        .send(orderData)
        .expect(201);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.orderId).toBeDefined();
    });
  });
});
```

### Integration Tests

```javascript
// Integration test for payment processing
describe('Payment Integration', () => {
  it('should process Stripe payment successfully', async () => {
    const order = await createTestOrder();
    const paymentIntent = await stripe.paymentIntents.create({
      amount: order.total * 100,
      currency: 'usd',
      metadata: { orderId: order._id.toString() }
    });
    
    // Simulate successful payment
    await stripe.paymentIntents.confirm(paymentIntent.id, {
      payment_method: 'pm_card_visa'
    });
    
    // Verify order status updated
    const updatedOrder = await Order.findById(order._id);
    expect(updatedOrder.status).toBe('completed');
  });
});
```

## Deployment

### Environment Configuration

```bash
# Marketplace environment variables
MARKETPLACE_API_URL=https://api.coursefunnels.com/marketplace
STRIPE_PUBLIC_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
AWS_S3_MARKETPLACE_BUCKET=coursefunnels-marketplace
ELASTICSEARCH_URL=https://search-marketplace.es.amazonaws.com
REDIS_URL=redis://marketplace-cache.redis.amazonaws.com:6379
```

### Docker Configuration

```dockerfile
# Marketplace service Dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: marketplace-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: marketplace-api
  template:
    metadata:
      labels:
        app: marketplace-api
    spec:
      containers:
      - name: marketplace-api
        image: coursefunnels/marketplace-api:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: marketplace-secrets
              key: mongodb-uri
        - name: STRIPE_SECRET_KEY
          valueFrom:
            secretKeyRef:
              name: marketplace-secrets
              key: stripe-secret
```

## Security Considerations

### API Security

- **Authentication**: JWT tokens with expiration
- **Authorization**: Role-based access control
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: Sanitize all user inputs
- **HTTPS Only**: Encrypt all communications

### File Security

- **Virus Scanning**: Scan uploaded files
- **File Type Validation**: Restrict allowed file types
- **Access Control**: Verify purchase before download
- **Secure URLs**: Time-limited signed URLs

### Payment Security

- **PCI Compliance**: Use certified payment processors
- **Webhook Verification**: Validate webhook signatures
- **Fraud Detection**: Monitor suspicious transactions
- **Data Encryption**: Encrypt sensitive payment data

---

*Last updated: December 2024*
*For technical support, contact: dev-support@coursefunnels.com*