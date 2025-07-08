# Marketplace Features

**Current Status: Phase 8 Implementation Complete**

This document provides comprehensive documentation for the CourseFunnels Marketplace features, which enable course creators to sell their courses and digital products through the platform.

## Overview

The CourseFunnels Marketplace is a comprehensive ecosystem that allows:
- Course creators to sell their educational content
- Students to discover and purchase high-quality courses
- Platform administrators to manage the marketplace ecosystem
- Affiliates to promote courses and earn commissions

## Core Marketplace Components

### 1. Seller Dashboard

The Seller Dashboard provides course creators with tools to manage their products, track sales, and optimize their offerings.

#### Key Features:
- **Product Management**: Create, edit, and manage course listings
- **Sales Analytics**: Track revenue, conversions, and customer metrics
- **Pricing Controls**: Set prices, discounts, and promotional offers
- **Review Management**: Monitor and respond to customer reviews
- **Affiliate Program Management**: Track affiliate performance and commissions

#### Implementation Details:
- React-based dashboard with real-time data visualization
- Integration with payment processing systems
- Automated sales reporting and tax calculation
- Performance optimization suggestions based on sales data

### 2. Marketplace Frontend

The Marketplace Frontend is the customer-facing storefront where students can discover, evaluate, and purchase courses.

#### Key Features:
- **Course Discovery**: Search, filter, and browse course offerings
- **Category Navigation**: Organized course categories and subcategories
- **Featured Collections**: Curated course collections and recommendations
- **Course Preview**: Sample content, curriculum overview, and instructor information
- **Reviews and Ratings**: Student feedback and course ratings
- **Wishlist and Cart**: Save courses for later or add to cart for purchase

#### Implementation Details:
- Responsive design optimized for all devices
- Personalized recommendations using AI algorithms
- SEO optimization for course listings
- Performance-optimized search functionality
- Social sharing integration

### 3. Payment Processing

The Payment Processing system handles all financial transactions within the marketplace.

#### Key Features:
- **Multiple Payment Methods**: Credit/debit cards, PayPal, Apple Pay, Google Pay
- **Subscription Management**: Recurring billing for subscription-based courses
- **Split Payments**: Automatic revenue sharing between platform and sellers
- **Tax Calculation**: Automatic tax calculation based on location
- **Refund Processing**: Streamlined refund workflow
- **Payment Security**: PCI-compliant payment processing

#### Implementation Details:
- Integration with Stripe Connect for split payments
- PayPal API integration for PayPal payments
- Secure token-based payment processing
- Automated invoice generation
- Compliance with international tax regulations

### 4. Affiliate System

The Affiliate System allows third-party promoters to market courses and earn commissions on sales.

#### Key Features:
- **Affiliate Registration**: Self-service affiliate signup and approval
- **Tracking Links**: Unique tracking links for each affiliate
- **Commission Management**: Configurable commission rates and tiers
- **Performance Analytics**: Conversion tracking and performance metrics
- **Payment Processing**: Automated commission payments
- **Marketing Materials**: Promotional assets for affiliates

#### Implementation Details:
- Cookie-based and server-side tracking mechanisms
- Fraud detection algorithms to prevent abuse
- Customizable commission structures per product
- Integration with payment systems for commission disbursement
- Affiliate portal with real-time reporting

## Database Schema

### Products Table
```sql
CREATE TABLE products (
  id UUID PRIMARY KEY,
  seller_id UUID REFERENCES users(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  short_description VARCHAR(500),
  price DECIMAL(10,2) NOT NULL,
  sale_price DECIMAL(10,2),
  sale_start_date TIMESTAMP,
  sale_end_date TIMESTAMP,
  category_id UUID REFERENCES categories(id),
  subcategory_id UUID REFERENCES subcategories(id),
  featured BOOLEAN DEFAULT false,
  status VARCHAR(50) DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  published_at TIMESTAMP,
  thumbnail_url VARCHAR(255),
  preview_video_url VARCHAR(255),
  average_rating DECIMAL(3,2) DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  student_count INTEGER DEFAULT 0
);
```

### Orders Table
```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  payment_method VARCHAR(50),
  payment_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  billing_address_id UUID REFERENCES addresses(id),
  coupon_code VARCHAR(50),
  discount_amount DECIMAL(10,2) DEFAULT 0,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  affiliate_id UUID REFERENCES affiliates(id),
  ip_address VARCHAR(45),
  user_agent TEXT
);
```

### Order Items Table
```sql
CREATE TABLE order_items (
  id UUID PRIMARY KEY,
  order_id UUID REFERENCES orders(id),
  product_id UUID REFERENCES products(id),
  quantity INTEGER DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  seller_id UUID REFERENCES users(id),
  commission_rate DECIMAL(5,2),
  platform_fee DECIMAL(10,2)
);
```

### Affiliates Table
```sql
CREATE TABLE affiliates (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'pending',
  commission_rate DECIMAL(5,2) DEFAULT 10.00,
  payment_method VARCHAR(50),
  payment_details JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_at TIMESTAMP,
  total_earnings DECIMAL(10,2) DEFAULT 0,
  unpaid_earnings DECIMAL(10,2) DEFAULT 0,
  last_payment_date TIMESTAMP,
  referral_code VARCHAR(50) UNIQUE
);
```

### Affiliate Transactions Table
```sql
CREATE TABLE affiliate_transactions (
  id UUID PRIMARY KEY,
  affiliate_id UUID REFERENCES affiliates(id),
  order_item_id UUID REFERENCES order_items(id),
  amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  paid_at TIMESTAMP,
  payment_id VARCHAR(255),
  product_id UUID REFERENCES products(id),
  seller_id UUID REFERENCES users(id),
  customer_id UUID REFERENCES users(id)
);
```

## API Endpoints

### Products API

#### List Products
```
GET /api/v1/marketplace/products
```

Query parameters:
- `category`: Filter by category ID
- `subcategory`: Filter by subcategory ID
- `seller`: Filter by seller ID
- `price_min`: Minimum price
- `price_max`: Maximum price
- `featured`: Filter featured products (true/false)
- `sort`: Sort by (price_asc, price_desc, newest, popular, rating)
- `page`: Page number
- `limit`: Items per page

#### Get Product
```
GET /api/v1/marketplace/products/:id
```

#### Create Product
```
POST /api/v1/marketplace/products
```

#### Update Product
```
PUT /api/v1/marketplace/products/:id
```

#### Delete Product
```
DELETE /api/v1/marketplace/products/:id
```

### Orders API

#### List Orders
```
GET /api/v1/marketplace/orders
```

#### Get Order
```
GET /api/v1/marketplace/orders/:id
```

#### Create Order
```
POST /api/v1/marketplace/orders
```

#### Update Order
```
PUT /api/v1/marketplace/orders/:id
```

#### Process Refund
```
POST /api/v1/marketplace/orders/:id/refund
```

### Affiliate API

#### Register as Affiliate
```
POST /api/v1/marketplace/affiliates/register
```

#### Get Affiliate Dashboard
```
GET /api/v1/marketplace/affiliates/dashboard
```

#### Get Affiliate Transactions
```
GET /api/v1/marketplace/affiliates/transactions
```

#### Generate Affiliate Link
```
POST /api/v1/marketplace/affiliates/links
```

## Frontend Components

### Marketplace Components

- **ProductCard**: Displays product information in grid or list view
- **ProductFilters**: Sidebar filters for product discovery
- **ProductDetail**: Detailed product page with tabs for different sections
- **ShoppingCart**: Cart management with quantity controls and totals
- **Checkout**: Multi-step checkout process with payment integration
- **OrderConfirmation**: Order success page with next steps
- **OrderHistory**: List of past orders with status and details
- **ProductReviews**: Review listing and submission form
- **WishlistManager**: Save and manage wishlist items

### Seller Dashboard Components

- **ProductManager**: CRUD interface for product management
- **SalesAnalytics**: Charts and metrics for sales performance
- **OrderManagement**: List and manage incoming orders
- **ReviewManagement**: Monitor and respond to product reviews
- **AffiliateTracking**: Track affiliate performance for products
- **PromotionManager**: Create and manage promotional offers
- **PayoutHistory**: View payment history and upcoming payouts

### Admin Dashboard Components

- **MarketplaceOverview**: Platform-wide marketplace metrics
- **SellerManagement**: Approve and manage marketplace sellers
- **CategoryManagement**: Manage product categories and taxonomy
- **CommissionSettings**: Configure platform and affiliate fees
- **FeaturedProductsManager**: Curate featured products and collections
- **DisputeResolution**: Handle customer disputes and refunds
- **PayoutProcessing**: Process seller and affiliate payouts

## Webhooks

The marketplace system provides webhooks for integrating with external systems:

### Available Webhook Events
- `product.created`
- `product.updated`
- `product.published`
- `order.created`
- `order.completed`
- `order.refunded`
- `affiliate.registered`
- `affiliate.commission_earned`
- `payout.processed`

### Webhook Payload Example
```json
{
  "event": "order.completed",
  "created_at": "2023-10-15T14:30:00Z",
  "data": {
    "order_id": "ord_12345",
    "customer_id": "usr_67890",
    "total_amount": 99.99,
    "items": [
      {
        "product_id": "prod_12345",
        "quantity": 1,
        "price": 99.99,
        "seller_id": "usr_54321"
      }
    ],
    "affiliate_id": "aff_12345",
    "commission_amount": 10.00
  }
}
```

## Security Considerations

### Payment Security
- PCI DSS compliance for payment processing
- Tokenization of payment information
- Secure checkout with HTTPS
- 3D Secure authentication for supported cards

### Fraud Prevention
- Velocity checks for suspicious purchasing patterns
- IP address monitoring for unusual activity
- Device fingerprinting for fraud detection
- Manual review process for high-risk transactions

### Data Protection
- Encryption of sensitive customer data
- Compliance with GDPR and CCPA regulations
- Data minimization principles
- Regular security audits and penetration testing

## Analytics and Reporting

### Seller Reports
- Sales by product
- Revenue trends
- Customer demographics
- Conversion rates
- Refund rates
- Affiliate performance

### Admin Reports
- Platform-wide sales metrics
- Top-performing products and categories
- Seller performance comparison
- Commission and fee collection
- Refund and dispute trends
- User acquisition channels

## Future Enhancements

### Planned for Phase 10
- **Bundle Creator**: Tool for sellers to create course bundles
- **Subscription Products**: Support for recurring subscription products
- **Advanced Affiliate Dashboard**: Enhanced analytics for affiliates
- **Marketplace Mobile App**: Dedicated mobile experience for marketplace
- **AI-Powered Recommendations**: Enhanced product recommendations
- **Dynamic Pricing**: Automated price optimization based on demand

## Implementation Checklist

- [x] Database schema design
- [x] API endpoints implementation
- [x] Payment processing integration
- [x] Seller dashboard development
- [x] Marketplace frontend development
- [x] Affiliate system implementation
- [x] Admin controls and reporting
- [x] Security measures implementation
- [x] Analytics and reporting tools
- [ ] Mobile app marketplace integration (In Progress - Phase 9)
- [ ] Advanced AI features (Planned - Phase 10)
- [ ] Subscription product support (Planned - Phase 10)

## Support and Resources

For marketplace-related support:
- **Seller Support**: marketplace-sellers@coursefunnels.com
- **Affiliate Support**: affiliates@coursefunnels.com
- **Technical Documentation**: [Developer Portal](https://developers.coursefunnels.com/marketplace)
- **API Reference**: [API Documentation](https://api.coursefunnels.com/docs/marketplace)
