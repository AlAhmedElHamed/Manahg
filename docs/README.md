# CourseFunnels Documentation

This directory contains comprehensive documentation for the CourseFunnels platform, covering everything from user guides to technical specifications for developers.

## Documentation Structure

```
docs/
├── getting-started/               # Onboarding documentation
│   ├── installation.md            # Setup instructions
│   ├── quick-start.md             # First steps for new users
│   └── faq.md                     # Frequently asked questions
├── user-guides/                   # End-user focused documentation
│   ├── platform-overview.md       # High-level platform description
│   ├── account-management.md      # Account management guide
│   ├── getting-started.md         # User onboarding guide
│   └── [feature-specific guides]  # Individual feature documentation
├── admin-guides/                  # Admin/operator focused documentation
│   ├── operations-guide.md        # Day-to-day operations
│   └── [admin-specific guides]    # Administration documentation
├── developer-docs/                # Developer-focused documentation
│   ├── architecture/              # System architecture documentation
│   │   ├── frontend.md            # Frontend architecture
│   │   └── [architecture docs]    # Other architecture documentation
│   ├── api/                       # API documentation
│   │   ├── endpoints/             # Individual endpoint documentation
│   │   └── openapi.yaml           # OpenAPI specification
│   ├── database/                  # Database documentation
│   └── integrations/              # Third-party integration docs
│       ├── lti-integration.md     # LTI integration guide
│       └── ai-integration.md      # AI integration documentation
├── design/                        # Design documentation
│   ├── ui-components/             # UI component documentation
│   └── design-tokens.md           # Design tokens and variables
├── deployment/                    # Deployment documentation
│   └── deployment-guide.md        # Deployment instructions
└── project/                       # Project management documentation
    ├── requirements.md            # Product requirements
    ├── tasks.md                   # Project tasks
    └── release-notes/             # Version release notes
│   ├── searchable-knowledge-base.md # Knowledge base implementation
│   └── video-tutorials.md  # Video tutorial system documentation
└── README.md               # This file
```

## Quick Links

### For Developers

- [API Documentation](./api/openapi.yaml) - Complete API reference using OpenAPI/Swagger
- [Component Library](./components/component-library.md) - React component documentation
- [System Architecture](./architecture/system-architecture.md) - Technical architecture overview
- [Database Schema](./database/database-schema.md) - MongoDB collection schemas and relationships

### For End Users

- [User Guide](./guides/user-guide.md) - Comprehensive guide for platform users
- [Video Tutorials](./guides/video-tutorials.md) - Visual step-by-step guides for key workflows
- [Knowledge Base](./guides/searchable-knowledge-base.md) - Searchable repository of help articles

### For Operations

- [Operations Guide](./guides/operations-guide.md) - Deployment, monitoring, and maintenance
- [Deployment Guide](./guides/deployment-guide.md) - Detailed deployment instructions for Digital Ocean and Hostinger

### For Implementation Teams

- [Contextual Help System](./guides/contextual-help-system.md) - In-app contextual help implementation
- [Interactive Onboarding](./guides/interactive-onboarding.md) - User onboarding system implementation
- [Mock Data System](./implementation/mock-data-system.md) - Platform-wide mock data implementation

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

## Generated Documentation

You can generate additional documentation formats using the following commands:

```bash
# Generate PDF version of user guide
npm run docs:pdf -- ./guides/user-guide.md

# Generate HTML version of all documentation
npm run docs:html

# Generate combined documentation site
npm run docs:site
```

## Documentation Roadmap

The following documentation improvements are planned:

1. Add code style and contribution guidelines
2. Create video tutorials for key workflows
3. Add interactive onboarding guides
4. Create contextual help system
5. Add searchable knowledge base

## Contact

For questions or suggestions about this documentation:

- **Documentation Team**: docs@coursefunnels.com
- **GitHub Issues**: Submit documentation issues [here](https://github.com/AlAhmedElHamed/coursefunnels/issues/new?labels=documentation)
