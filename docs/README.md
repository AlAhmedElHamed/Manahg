# CourseFunnels Documentation

This directory contains comprehensive documentation for the CourseFunnels platform, covering everything from user guides to technical specifications for developers.

## Current Project Status

**Current Phase: Phase 9.5**
- Phase 9: Mobile App Development (Complete)
- Phase 9.5: Advanced LMS Features Enhancement (Complete)

## Documentation Structure

```
docs/
├── _server/                       # Documentation server files
│   ├── server.js                  # Documentation server implementation
│   └── styles.css                 # Documentation styling
├── getting-started/               # Onboarding documentation
│   ├── installation.md            # Setup instructions
│   ├── quick-start.md             # First steps for new users
│   └── faq.md                     # Frequently asked questions
├── user-guides/                   # End-user focused documentation
│   ├── platform-overview.md       # High-level platform description
│   ├── account-management.md      # Account management guide
│   ├── course-management.md       # Course creation and management
│   ├── mobile-app-guide.md        # Mobile application usage guide
│   ├── UserJourney.md             # User journey documentation
│   └── user-training-materials.md # Training materials for users
├── admin-guides/                  # Admin/operator focused documentation
│   ├── operations-guide.md        # Day-to-day operations
│   └── system-management-guide.md # System administration documentation
├── developer-docs/                # Developer-focused documentation
│   ├── architecture/              # System architecture documentation
│   │   ├── frontend.md            # Frontend architecture
│   │   ├── backend.md             # Backend architecture
│   │   └── mobile.md              # Mobile architecture
│   ├── api/                       # API documentation
│   │   ├── endpoints/             # Individual endpoint documentation
│   │   └── openapi.yaml           # OpenAPI specification
│   ├── database/                  # Database documentation
│   ├── testing-guidelines.md      # Testing guidelines and best practices
│   ├── url.md                     # URL structure and routing documentation
│   └── integrations/              # Third-party integration docs
│       ├── lti-integration-guide.md # LTI integration guide
│       ├── dashboard-ai-integration-plan.md # AI dashboard integration
│       ├── ai-integration.md      # AI integration documentation
│       ├── ai-marketplace.md      # AI marketplace components and integration
│       ├── ai-services.md         # AI services implementation details
│       ├── video-providers.md     # Multi-provider video hosting integration
│       └── blockchain.md          # Blockchain certificate verification
├── design/                        # Design documentation
│   ├── ui-components/             # UI component documentation
│   ├── design-tokens.md           # Design tokens and variables
│   └── ui-development-plan.md     # UI development planning
├── deployment/                    # Deployment documentation
│   ├── backend-deployment.md      # Backend deployment instructions
│   ├── frontend-deployment.md     # Frontend deployment instructions
│   └── mobile-deployment.md       # Mobile app deployment instructions
├── components/                    # Component documentation
│   └── component-documentation.md # Documentation for components
├── implementation/                # Implementation documentation
│   └── early-access-implementation.md # Early access feature implementation
├── project/                       # Project management documentation
│   └── tasks.md                   # Project tasks and progress tracking
├── marketplace/                   # Marketplace documentation
│   ├── overview.md                # Marketplace overview
│   ├── certificate-marketplace.md  # Certificate marketplace documentation
│   ├── seller-guide.md            # Guide for marketplace sellers
│   ├── buyer-guide.md             # Guide for marketplace buyers
│   └── integration-guide.md       # Marketplace integration guide
├── mobile/                        # Mobile app documentation (In Progress)
│   ├── admin-app.md               # Admin mobile app documentation
│   ├── school-app.md              # School mobile app documentation
│   └── student-app.md             # Student mobile app documentation
├── consolidated/                  # Consolidated documentation
├── components/                    # Component library documentation
├── implementation/                # Implementation details
└── tasks.md                       # Project tasks and current status
```

## Key Features Documentation

### Core Platform Features

- [User Management](./user-guides/account-management.md) - User roles, permissions, and account management
- [Course Management](./user-guides/course-management.md) - Course creation, content management, and delivery
- [Payment Processing](./developer-docs/integrations/payment-processing.md) - Payment gateway integrations and subscription management
- [Analytics Dashboard](./user-guides/analytics-dashboard.md) - Data visualization and reporting tools

### Advanced Features

- [AI Content Generation](./developer-docs/integrations/ai-integration.md) - AI-powered content creation and grading
- [LTI Integration](./developer-docs/integrations/lti-integration.md) - Learning Tools Interoperability implementation
- [Marketplace](./marketplace/overview.md) - Digital marketplace for courses, certificates, and integrations
- [Mobile Applications](./mobile/overview.md) - Admin, school, and student mobile applications

### Recently Updated Features

- [Early Access Implementation](./early-access-implementation.md) - Beta testing and early access program
- [Dashboard AI Integration](./dashboard-ai-integration-plan.md) - AI-powered analytics and recommendations
- [Marketplace Enhancement](./marketplace/enhancement-plan.md) - Expanded marketplace capabilities

## Quick Links

### For Developers

- [API Documentation](./api/openapi.yaml) - Complete API reference using OpenAPI/Swagger
- [Component Library](./components/component-library.md) - React component documentation
- [System Architecture](./architecture/system-architecture.md) - Technical architecture overview
- [Database Schema](./database/database-schema.md) - Database schemas and relationships

### For End Users

- [User Guide](./guides/user-guide.md) - Comprehensive guide for platform users
- [Mobile App Guides](./mobile/student-app.md) - Mobile application user guides
- [Marketplace Guide](./marketplace/buyer-guide.md) - Guide for marketplace users

### For Operations

- [Operations Guide](./guides/operations-guide.md) - Deployment, monitoring, and maintenance
- [Deployment Guide](./deployment/backend-deployment.md) - Detailed deployment instructions

## Using This Documentation

### Viewing API Documentation

The API documentation is provided in OpenAPI/Swagger format. You can view it using:

1. **Swagger UI**: Upload the `openapi.yaml` file to [Swagger Editor](https://editor.swagger.io/)
2. **ReDoc**: Use ReDoc to generate a readable documentation site:
   ```bash
   npm install -g redoc-cli
   redoc-cli bundle ./api/openapi.yaml -o ./api/index.html
   ```

### Contributing to Documentation

When contributing to this documentation, please follow these guidelines:

1. Use Markdown format for all documentation files except API specifications
2. Keep content up-to-date with the latest codebase changes
3. Include code examples where appropriate
4. For API changes, update the OpenAPI specification
5. For component changes, update the component library documentation

## Contact

For questions or suggestions about this documentation:

- **Documentation Team**: docs@coursefunnels.com
- **GitHub Issues**: Submit documentation issues [here](https://github.com/AlAhmedElHamed/coursefunnels/issues/new?labels=documentation)
