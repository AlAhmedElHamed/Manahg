# AI Marketplace Integration

**Current Status: Phase 9.5 Implementation Complete**

This document outlines the AI Marketplace components and integration in CourseFunnels, which allows users to discover, purchase, and utilize AI-powered educational tools.

## Overview

The AI Marketplace is a specialized section within the CourseFunnels marketplace that focuses on AI-powered educational tools, services, and content. It provides a platform for developers to offer AI solutions and for educators to enhance their courses with cutting-edge AI technology.

## Core Components

### Database Schema

```javascript
// AI Product Schema
const aiProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  shortDescription: {
    type: String,
    required: true,
    maxlength: 150
  },
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    enum: [
      'content-generation',
      'assessment',
      'personalization',
      'analytics',
      'tutoring',
      'feedback',
      'research',
      'accessibility',
      'other'
    ],
    required: true
  },
  subcategory: {
    type: String
  },
  pricing: {
    model: {
      type: String,
      enum: ['one-time', 'subscription', 'usage-based', 'free'],
      required: true
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      enum: ['USD', 'EUR', 'GBP'],
      default: 'USD'
    },
    usageRates: [{
      tier: String,
      limit: Number,
      price: Number
    }]
  },
  apiSpec: {
    type: mongoose.Schema.Types.Mixed
  },
  integrationMethod: {
    type: String,
    enum: ['api', 'iframe', 'plugin', 'standalone'],
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'pending-review', 'active', 'rejected', 'suspended'],
    default: 'draft'
  },
  featuredRank: {
    type: Number,
    default: 0
  },
  stats: {
    installs: {
      type: Number,
      default: 0
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    reviewCount: {
      type: Number,
      default: 0
    }
  },
  requirements: {
    type: [String]
  },
  tags: {
    type: [String]
  }
}, { timestamps: true });
```

## API Endpoints

### AI Products

#### List AI Products

```
GET /api/v1/marketplace/ai
```

**Query Parameters:**
- `category`: Filter by category
- `pricing.model`: Filter by pricing model
- `search`: Search term
- `sort`: Sort field (default: featuredRank)
- `order`: Sort order (asc/desc, default: desc)
- `page`: Page number
- `limit`: Items per page

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "60d21b4667d0d8992e610c90",
        "name": "AI Essay Grader Pro",
        "shortDescription": "Automated essay grading with detailed feedback and improvement suggestions",
        "vendor": {
          "id": "60d21b4667d0d8992e610c80",
          "name": "EduAI Solutions",
          "logo": "https://example.com/vendor-logo.png"
        },
        "category": "assessment",
        "pricing": {
          "model": "subscription",
          "basePrice": 29.99,
          "currency": "USD"
        },
        "integrationMethod": "api",
        "stats": {
          "installs": 1250,
          "rating": 4.7,
          "reviewCount": 89
        },
        "tags": ["essay-grading", "feedback", "rubric-alignment"]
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

#### Get AI Product Details

```
GET /api/v1/marketplace/ai/:id
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "60d21b4667d0d8992e610c90",
    "name": "AI Essay Grader Pro",
    "description": "AI Essay Grader Pro is an advanced automated essay grading tool that provides detailed feedback, improvement suggestions, and rubric alignment analysis. The tool uses natural language processing to evaluate writing quality, content relevance, structure, and argumentation.",
    "shortDescription": "Automated essay grading with detailed feedback and improvement suggestions",
    "vendor": {
      "id": "60d21b4667d0d8992e610c80",
      "name": "EduAI Solutions",
      "logo": "https://example.com/vendor-logo.png",
      "website": "https://eduaisolutions.com",
      "supportEmail": "support@eduaisolutions.com"
    },
    "category": "assessment",
    "subcategory": "writing-assessment",
    "pricing": {
      "model": "subscription",
      "basePrice": 29.99,
      "currency": "USD",
      "usageRates": [
        {
          "tier": "Basic",
          "limit": 100,
          "price": 29.99
        },
        {
          "tier": "Professional",
          "limit": 500,
          "price": 99.99
        },
        {
          "tier": "Enterprise",
          "limit": 2000,
          "price": 299.99
        }
      ]
    },
    "apiSpec": {
      "endpoints": {
        "gradeEssay": "/api/grade",
        "getBatchResults": "/api/results/{batchId}"
      },
      "authentication": "API Key",
      "rateLimit": "100 requests per minute"
    },
    "integrationMethod": "api",
    "status": "active",
    "requirements": [
      "Course must have writing assignments",
      "Text submissions only (no file uploads)"
    ],
    "tags": ["essay-grading", "feedback", "rubric-alignment"],
    "screenshots": [
      "https://example.com/screenshots/ai-essay-grader-1.png",
      "https://example.com/screenshots/ai-essay-grader-2.png"
    ],
    "demoVideo": "https://example.com/videos/ai-essay-grader-demo.mp4",
    "documentation": "https://docs.eduaisolutions.com/essay-grader-api",
    "stats": {
      "installs": 1250,
      "rating": 4.7,
      "reviewCount": 89
    },
    "createdAt": "2023-01-15T10:30:00Z",
    "updatedAt": "2023-06-20T14:45:00Z"
  }
}
```

## Frontend Components

### AI Marketplace Components

The frontend implementation includes the following components:

- **AIMarketplaceList**: Main component for browsing AI products
- **AIProductCard**: Card component for individual AI products
- **AIProductDetail**: Detailed view of an AI product with purchase options
- **AIIntegrationWizard**: Step-by-step guide for integrating AI products
- **AIUsageDashboard**: Dashboard for monitoring AI product usage

### Example Component

```jsx
// AIProductCard.jsx
import React from 'react';
import { Card, Badge, Button, Image, Rating } from '../common';
import { formatCurrency } from '../../utils/formatters';

const AIProductCard = ({ product, onViewDetails }) => {
  const { 
    id, 
    name, 
    shortDescription, 
    vendor, 
    category,
    pricing,
    stats
  } = product;
  
  return (
    <Card className="ai-product-card">
      <div className="product-header">
        <Image 
          src={vendor.logo || '/images/ai-placeholder.png'} 
          alt={vendor.name}
          className="vendor-logo"
        />
        <Badge variant="info">{category}</Badge>
      </div>
      
      <div className="product-details">
        <h3>{name}</h3>
        <p className="vendor-name">by {vendor.name}</p>
        <p className="description">{shortDescription}</p>
        
        <div className="product-stats">
          <Rating value={stats.rating} />
          <span className="review-count">({stats.reviewCount} reviews)</span>
          <span className="installs">{stats.installs} installs</span>
        </div>
        
        <div className="pricing">
          <span className="price">
            {pricing.model === 'free' 
              ? 'Free' 
              : `${formatCurrency(pricing.basePrice, pricing.currency)}${pricing.model === 'subscription' ? '/mo' : ''}`
            }
          </span>
          <Badge variant={pricing.model === 'free' ? 'success' : 'primary'}>
            {pricing.model === 'one-time' ? 'One-time' : 
             pricing.model === 'subscription' ? 'Subscription' : 
             pricing.model === 'usage-based' ? 'Usage-based' : 'Free'}
          </Badge>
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

export default AIProductCard;
```

## Integration Methods

### API Integration

For AI products that expose an API:

```javascript
// Example of AI product API integration
import { useAIProduct } from '../../hooks/useAIProduct';

const EssayGradingComponent = ({ assignmentId, submissionId }) => {
  const { 
    gradeEssay, 
    gradeStatus, 
    gradeResult, 
    error 
  } = useAIProduct('ai-essay-grader-pro');
  
  const handleGradeSubmission = async () => {
    await gradeEssay({
      submissionId,
      assignmentId,
      options: {
        includeGrammarCheck: true,
        includePlagiarismCheck: true,
        rubricId: 'custom-rubric-123'
      }
    });
  };
  
  return (
    <div className="essay-grading-container">
      {/* Component implementation */}
    </div>
  );
};
```

### Plugin Integration

For AI products that use the plugin architecture:

```javascript
// Example of AI plugin registration
import { registerAIPlugin } from '../../services/aiPluginRegistry';

registerAIPlugin({
  id: 'ai-content-generator',
  name: 'AI Content Generator',
  version: '1.2.0',
  mountPoints: [
    {
      target: 'course-editor.content-tools',
      component: ContentGeneratorTool,
      props: {
        apiKey: process.env.REACT_APP_AI_CONTENT_GENERATOR_API_KEY
      }
    },
    {
      target: 'assignment-editor.tools',
      component: AssignmentPromptGenerator,
      props: {
        apiKey: process.env.REACT_APP_AI_CONTENT_GENERATOR_API_KEY
      }
    }
  ],
  permissions: [
    'content:read',
    'content:write'
  ]
});
```

## Security Considerations

### Data Privacy

- All AI products must comply with platform data privacy policies
- User data is never shared with third-party vendors without explicit consent
- Data processing agreements are required for all AI vendors

### API Security

- API keys are encrypted and stored securely
- Rate limiting prevents abuse
- Audit logging tracks all AI product usage
- Regular security reviews for all integrated AI products

## Analytics and Reporting

The AI Marketplace includes specialized analytics:

- **AI Product Usage**: Track usage patterns across different AI tools
- **Integration Success**: Monitor successful integrations vs. failures
- **ROI Metrics**: Measure the impact of AI tools on course outcomes
- **User Satisfaction**: Track ratings and reviews for AI products

## Future Enhancements (Phase 10)

- **AI Product Bundling**: Create packages of complementary AI tools
- **Custom AI Model Training**: Allow instructors to train custom AI models
- **AI Recommendation Engine**: Suggest AI tools based on course content
- **Automated AI Integration**: One-click integration for popular AI tools
- **AI Marketplace API**: Allow third-party platforms to access the AI marketplace

## Implementation Checklist

- [x] Database schema design
- [x] AI product service implementation
- [x] API endpoints for AI marketplace
- [x] Frontend components for AI marketplace
- [x] Integration framework for AI products
- [x] Security review process
- [x] Analytics dashboard
- [ ] Mobile app integration (In Progress)

## Support and Resources

- **API Documentation**: See the [API Reference](../api/overview.md) for detailed endpoint information
- **Integration Guide**: See the [AI Integration Documentation](./ai-integration.md) for integration details
- **Frontend Components**: See the [Component Library](../../components/component-library.md) for reusable UI components
- **Support Contact**: ai-marketplace@coursefunnels.com
