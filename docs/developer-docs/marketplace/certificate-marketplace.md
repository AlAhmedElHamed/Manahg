# Certificate Marketplace

**Current Status: Phase 9.5 Implementation Complete**

This document outlines the Certificate Marketplace functionality in CourseFunnels, which allows users to buy, sell, and trade blockchain-verified certificates.

## Overview

The Certificate Marketplace extends the core marketplace functionality with specialized features for digital certificate trading. It leverages blockchain verification to ensure certificate authenticity and provides a secure platform for certificate transactions.

## Core Components

### Database Schema

```javascript
// Certificate Marketplace Schema
const certificateMarketplaceSchema = new mongoose.Schema({
  certificateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Certificate',
    required: true,
    index: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    enum: ['USD', 'EUR', 'GBP', 'ETH', 'MATIC'],
    default: 'USD'
  },
  status: {
    type: String,
    enum: ['active', 'sold', 'cancelled', 'expired'],
    default: 'active',
    index: true
  },
  description: {
    type: String,
    maxlength: 1000
  },
  tags: [{
    type: String,
    maxlength: 50
  }],
  features: [{
    type: String,
    maxlength: 100
  }],
  expiresAt: {
    type: Date,
    index: true
  },
  purchasedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  purchasedAt: {
    type: Date
  },
  transactionId: {
    type: String
  }
}, { timestamps: true });
```

### Service Architecture

The Certificate Marketplace is implemented through two main services:

1. **certificateMarketplace.service.js**: Handles certificate-specific marketplace operations
2. **blockchainVerification.service.js**: Manages blockchain verification and certificate ownership transfer

## API Endpoints

### Certificate Listing

#### Create Certificate Listing

```
POST /api/v1/marketplace/certificates
```

**Request Body:**
```json
{
  "certificateId": "60d21b4667d0d8992e610c85",
  "price": 99.99,
  "currency": "USD",
  "description": "Advanced Machine Learning Certificate from Stanford University",
  "tags": ["machine-learning", "ai", "stanford"],
  "features": ["Digital Certificate", "Blockchain Verified"],
  "expiresAt": "2025-12-31T23:59:59Z"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "60d21b4667d0d8992e610c86",
    "certificateId": "60d21b4667d0d8992e610c85",
    "seller": {
      "id": "60d21b4667d0d8992e610c80",
      "name": "John Doe",
      "avatar": "https://example.com/avatar.jpg"
    },
    "price": 99.99,
    "currency": "USD",
    "status": "active",
    "description": "Advanced Machine Learning Certificate from Stanford University",
    "tags": ["machine-learning", "ai", "stanford"],
    "features": ["Digital Certificate", "Blockchain Verified"],
    "expiresAt": "2025-12-31T23:59:59Z",
    "createdAt": "2023-07-08T12:00:00Z",
    "updatedAt": "2023-07-08T12:00:00Z"
  }
}
```

#### Get Certificate Listings

```
GET /api/v1/marketplace/certificates
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `sort`: Sort field (default: createdAt)
- `order`: Sort order (asc/desc, default: desc)
- `tags`: Filter by tags (comma-separated)
- `minPrice`: Minimum price
- `maxPrice`: Maximum price
- `seller`: Filter by seller ID
- `status`: Filter by status

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "60d21b4667d0d8992e610c86",
        "certificateId": "60d21b4667d0d8992e610c85",
        "seller": {
          "id": "60d21b4667d0d8992e610c80",
          "name": "John Doe",
          "avatar": "https://example.com/avatar.jpg"
        },
        "price": 99.99,
        "currency": "USD",
        "status": "active",
        "description": "Advanced Machine Learning Certificate from Stanford University",
        "tags": ["machine-learning", "ai", "stanford"],
        "features": ["Digital Certificate", "Blockchain Verified"],
        "expiresAt": "2025-12-31T23:59:59Z",
        "createdAt": "2023-07-08T12:00:00Z",
        "updatedAt": "2023-07-08T12:00:00Z"
      }
    ],
    "pagination": {
      "total": 45,
      "page": 1,
      "limit": 20,
      "pages": 3
    }
  }
}
```

#### Get Certificate Listing Details

```
GET /api/v1/marketplace/certificates/:id
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "60d21b4667d0d8992e610c86",
    "certificateId": "60d21b4667d0d8992e610c85",
    "certificate": {
      "id": "60d21b4667d0d8992e610c85",
      "title": "Advanced Machine Learning",
      "issuer": "Stanford University",
      "issuedTo": "John Doe",
      "issuedAt": "2023-06-15T00:00:00Z",
      "blockchainVerified": true,
      "blockchainData": {
        "network": "polygon",
        "contractAddress": "0x1234567890abcdef1234567890abcdef12345678",
        "tokenId": "123456",
        "transactionId": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890"
      },
      "verificationUrl": "https://polygonscan.com/tx/0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
      "metadata": {
        "courseId": "60d21b4667d0d8992e610c70",
        "courseName": "Advanced Machine Learning",
        "completionDate": "2023-06-15T00:00:00Z",
        "grade": "A",
        "skills": ["Machine Learning", "Neural Networks", "Deep Learning"]
      }
    },
    "seller": {
      "id": "60d21b4667d0d8992e610c80",
      "name": "John Doe",
      "avatar": "https://example.com/avatar.jpg",
      "bio": "AI enthusiast and software engineer",
      "ratings": {
        "average": 4.8,
        "count": 25
      }
    },
    "price": 99.99,
    "currency": "USD",
    "status": "active",
    "description": "Advanced Machine Learning Certificate from Stanford University",
    "tags": ["machine-learning", "ai", "stanford"],
    "features": ["Digital Certificate", "Blockchain Verified"],
    "expiresAt": "2025-12-31T23:59:59Z",
    "createdAt": "2023-07-08T12:00:00Z",
    "updatedAt": "2023-07-08T12:00:00Z"
  }
}
```

### Certificate Transactions

#### Purchase Certificate

```
POST /api/v1/marketplace/certificates/:id/purchase
```

**Request Body:**
```json
{
  "paymentMethodId": "pm_card_visa"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "60d21b4667d0d8992e610c87",
    "certificateId": "60d21b4667d0d8992e610c85",
    "listingId": "60d21b4667d0d8992e610c86",
    "buyer": "60d21b4667d0d8992e610c81",
    "seller": "60d21b4667d0d8992e610c80",
    "price": 99.99,
    "currency": "USD",
    "status": "completed",
    "paymentId": "pi_3NJgk42eZvKYlo2C1gkLXcYZ",
    "transactionId": "txn_3NJgk42eZvKYlo2C1gkLXcYZ",
    "blockchainTransactionId": "0xdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcd",
    "createdAt": "2023-07-08T14:30:00Z",
    "updatedAt": "2023-07-08T14:30:00Z"
  }
}
```

#### Cancel Certificate Listing

```
POST /api/v1/marketplace/certificates/:id/cancel
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "60d21b4667d0d8992e610c86",
    "status": "cancelled",
    "updatedAt": "2023-07-08T15:00:00Z"
  }
}
```

## Implementation Details

### Certificate Ownership Transfer

When a certificate is purchased, the ownership is transferred both in the database and on the blockchain:

```javascript
// Excerpt from certificateMarketplace.service.js
async function transferCertificateOwnership(certificateId, fromUserId, toUserId) {
  // Update certificate ownership in database
  const certificate = await Certificate.findByIdAndUpdate(
    certificateId,
    { 
      owner: toUserId,
      transferHistory: { $push: { from: fromUserId, to: toUserId, date: new Date() } }
    },
    { new: true }
  );
  
  // If blockchain verified, update on blockchain
  if (certificate.blockchainVerified) {
    try {
      const buyer = await User.findById(toUserId);
      await blockchainService.updateCertificateOwnership(certificateId, buyer.walletAddress);
    } catch (blockchainError) {
      console.error('Error updating certificate ownership on blockchain:', blockchainError);
      // Continue with the transfer even if blockchain update fails
    }
  }
  
  return certificate;
}
```

### Blockchain Verification Check

Before listing a certificate, the system verifies that it has been blockchain-verified:

```javascript
// Excerpt from certificateMarketplace.service.js
async function createCertificateListing(certificateId, sellerId, listingData) {
  const certificate = await Certificate.findById(certificateId);
  
  // Verify certificate exists and belongs to seller
  if (!certificate) {
    throw new Error('Certificate not found');
  }
  
  if (certificate.owner.toString() !== sellerId.toString()) {
    throw new Error('You do not own this certificate');
  }
  
  // Verify certificate is blockchain verified
  if (!certificate.blockchainVerified) {
    throw new Error('Certificate must be blockchain verified before listing on marketplace');
  }
  
  // Create listing
  const listing = new CertificateMarketplaceListing({
    certificateId,
    seller: sellerId,
    ...listingData
  });
  
  await listing.save();
  return listing;
}
```

## Frontend Components

### Certificate Marketplace Components

The frontend implementation includes the following components:

- **CertificateMarketplaceList**: Displays available certificate listings with filtering and sorting
- **CertificateListingCard**: Card component for individual certificate listings
- **CertificateListingDetail**: Detailed view of a certificate listing with purchase option
- **CertificateVerificationModal**: Modal for verifying certificate authenticity
- **CertificateTransferHistory**: Component showing the ownership history of a certificate

### Example Component

```jsx
// CertificateListingCard.jsx
import React from 'react';
import { Card, Badge, Button, Image } from '../common';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { BlockchainVerifiedBadge } from '../certificates';

const CertificateListingCard = ({ listing, onViewDetails }) => {
  const { 
    id, 
    certificate, 
    price, 
    currency, 
    seller, 
    expiresAt 
  } = listing;
  
  return (
    <Card className="certificate-listing-card">
      <div className="certificate-preview">
        <Image 
          src={certificate.thumbnailUrl || '/images/certificate-placeholder.png'} 
          alt={certificate.title}
        />
        <BlockchainVerifiedBadge verified={certificate.blockchainVerified} />
      </div>
      
      <div className="listing-details">
        <h3>{certificate.title}</h3>
        <p className="issuer">Issued by {certificate.issuer}</p>
        
        <div className="seller-info">
          <Image src={seller.avatar} alt={seller.name} className="avatar" />
          <span>{seller.name}</span>
          <Badge variant={seller.ratings.average >= 4.5 ? 'success' : 'warning'}>
            {seller.ratings.average} ★
          </Badge>
        </div>
        
        <div className="price-container">
          <span className="price">{formatCurrency(price, currency)}</span>
          {expiresAt && (
            <span className="expires-at">
              Expires: {formatDate(expiresAt)}
            </span>
          )}
        </div>
        
        <Button 
          variant="primary" 
          onClick={() => onViewDetails(id)}
          className="view-details-btn"
        >
          View Details
        </Button>
      </div>
    </Card>
  );
};

export default CertificateListingCard;
```

## Security Considerations

### Certificate Authenticity

- All certificates must be blockchain-verified before listing
- Smart contract verification ensures certificate authenticity
- IPFS metadata storage prevents tampering with certificate data

### Transaction Security

- Payment processing uses Stripe with Strong Customer Authentication (SCA)
- Multi-signature verification for blockchain transfers
- Escrow system for high-value certificates

### Fraud Prevention

- Seller reputation system
- Certificate history tracking
- Automated authenticity checks
- Manual review process for high-value certificates

## Analytics and Reporting

The Certificate Marketplace includes specialized analytics:

- **Certificate Value Trends**: Track price trends for different certificate types
- **Popular Certificate Categories**: Identify most valuable certificate categories
- **Seller Performance**: Track seller ratings and transaction volume
- **Marketplace Activity**: Monitor listing creation, purchases, and cancellations

## Future Enhancements (Phase 10)

- **Certificate Bundling**: Allow sellers to create and sell certificate bundles
- **Auction System**: Enable auction-style sales for premium certificates
- **Cross-Chain Support**: Expand blockchain verification to additional networks
- **NFT Marketplace Integration**: Connect with popular NFT marketplaces
- **Skill Verification**: Enhanced skill verification through blockchain attestations

## Implementation Checklist

- [x] Database schema design
- [x] Certificate marketplace service implementation
- [x] API endpoints for listing management
- [x] API endpoints for certificate purchases
- [x] Blockchain ownership transfer integration
- [x] Frontend components for marketplace
- [x] Payment processing integration
- [x] Certificate verification system
- [x] Analytics dashboard
- [ ] Mobile app integration (In Progress)

## Support and Resources

- **API Documentation**: See the [API Reference](../api/overview.md) for detailed endpoint information
- **Blockchain Integration**: See the [Blockchain Documentation](../integrations/blockchain.md) for details on the verification system
- **Frontend Components**: See the [Component Library](../../components/component-library.md) for reusable UI components
- **Support Contact**: marketplace-support@coursefunnels.com
