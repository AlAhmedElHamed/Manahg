# 🚀 CourseFunnels

<div align="center">

![CourseFunnels Logo](frontend/public/logo192.png)

**A powerful SaaS platform enabling educators and course creators to build high-converting sales funnels, manage course content, and process payments seamlessly.**

[![GitHub license](https://img.shields.io/github/license/AlAhmedElHamed/coursefunnels)](https://github.com/AlAhmedElHamed/coursefunnels/blob/master/LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/AlAhmedElHamed/coursefunnels/pulls)
[![Current Phase](https://img.shields.io/badge/Current%20Phase-9.5-blue)](https://github.com/AlAhmedElHamed/coursefunnels/blob/master/docs/tasks.md)

</div>

## 📋 Overview

CourseFunnels is a comprehensive platform designed to help course creators, educators, and digital product sellers maximize their sales through optimized marketing funnels, seamless course delivery, and integrated payment processing. The platform now includes mobile applications, advanced LMS features, AI-powered tools, multi-provider video hosting, and blockchain-verified certificates.

## 🔧 Setup Instructions

### Prerequisites

- Node.js (v16+)
- npm or yarn
- Git
- Docker (optional, for containerized development)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/AlAhmedElHamed/coursefunnels.git
   cd coursefunnels
   ```

2. Install dependencies:
   ```bash
   # Install frontend dependencies
   cd frontend
   npm install
   
   # Install backend dependencies
   cd ../backend
   npm install
   ```

3. Set up environment variables:
   - Copy `.env.example` to `.env` in both frontend and backend directories
   - Update the variables as needed

4. Start development servers:
   ```bash
   # Start frontend
   cd frontend
   npm start
   
   # Start backend (in a new terminal)
   cd backend
   npm run dev
   ```

### Platform-Specific Scripts

- **Windows**: Use the scripts in `scripts/platform-scripts/win/`
- **Mac/Linux**: Use the scripts in `scripts/platform-scripts/mac/`

## 🌟 Key Features

### Core Platform
- **Sales Funnel Builder**: Drag-and-drop funnel creation with templates and A/B testing
- **Course Management**: Comprehensive LMS with modules, lessons, and assessments
- **Payment Processing**: Multiple payment gateways with subscription and one-time payment options
- **User Management**: Role-based access control with custom permissions
- **Analytics Dashboard**: Detailed insights on sales, student engagement, and funnel performance

### Mobile Applications (Phase 9)
- **Student Mobile App**: Access courses, track progress, and engage with content on-the-go
- **Instructor Mobile App**: Manage courses, monitor student progress, and respond to questions
- **Admin Mobile App**: Complete platform management from mobile devices
- **Offline Access**: Download and consume course content without internet connection
- **Push Notifications**: Real-time alerts for course updates, messages, and deadlines

### Advanced LMS Features (Phase 9.5)
- **Adaptive Learning Paths**: Personalized learning experiences based on student performance
- **Advanced Assessment Tools**: Proctored exams, randomized question banks, and peer assessments
- **Interactive Content**: Interactive videos, simulations, 3D models, and H5P integration
- **Learning Analytics**: Comprehensive student performance and engagement metrics
- **Advanced Content Management**: Content versioning, reuse, and bulk operations

### Integrations
- **Multi-Provider Video Hosting**: Support for YouTube, Vimeo, Wistia, and self-hosted videos
- **Blockchain-Verified Certificates**: Tamper-proof credentials using blockchain technology
- **AI-Powered Features**: Content generation, essay grading, personalized learning, and predictive analytics
- **Marketplace**: Complete ecosystem for selling and purchasing courses with affiliate system
- **LTI Integration**: Seamless connection with external learning platforms

## 📁 Project Structure

```
coursefunnels/
├── frontend/           # React.js frontend application
├── backend/            # Node.js backend API
├── mobile/             # Mobile applications (iOS, Android, Flutter)
├── scripts/            # Utility scripts for development
│   ├── auto-fix-hooks.mjs    # Fix React hook dependency issues
│   ├── auto-fix-lints.mjs    # Fix common lint issues
│   └── platform-scripts/     # Platform-specific scripts
├── docs/               # Project documentation
│   ├── api/            # API documentation
│   ├── architecture/   # System architecture
│   ├── design/         # UI/UX design assets
│   ├── components/     # Component documentation
│   ├── developer-docs/ # Developer guides and integration docs
│   └── mobile/         # Mobile app documentation
├── marketplace/        # Marketplace implementation
└── test/               # Test suite
```

## 🔄 Development Workflow

1. **Lint and Test**: Run linting and tests before making changes
   ```bash
   npm run lint
   npm test
   ```

2. **Fix Common Issues**: Use the utility scripts to fix common issues
   ```bash
   # Fix hook dependency issues
   node scripts/fix-hook-deps.mjs frontend/src/components
   
   # Fix unused imports/variables
   node scripts/auto-fix-lints.mjs frontend/src/components
   ```

3. **Create a Branch**: Create a feature branch for your changes
   ```bash
   git checkout -b feature/your-feature-name
   ```

4. **Commit and Push**: Commit your changes and push to GitHub
   ```bash
   git commit -m "Add your feature"
   git push origin feature/your-feature-name
   ```

## 🛠️ Technical Architecture

### Frontend
- **Framework**: [React.js](https://reactjs.org/) with [Tailwind CSS](https://tailwindcss.com/)
- **State Management**: [Redux](https://redux.js.org/) with [Redux Toolkit](https://redux-toolkit.js.org/)
- **Routing**: [React Router](https://reactrouter.com/)
- **Internationalization**: Custom i18n implementation with support for 12 languages
- **UI Components**: Comprehensive custom component library
- **Video Player**: Multi-provider video integration with adaptive streaming
- **Interactive Content**: H5P integration and custom interactive components

### Mobile
- **Framework**: [Flutter](https://flutter.dev/) for cross-platform development
- **State Management**: Provider pattern and Riverpod
- **Offline Support**: Local SQLite database with sync capabilities
- **Push Notifications**: Firebase Cloud Messaging
- **Native Features**: Camera, QR scanner, biometric authentication

### Backend
- **Framework**: [Node.js](https://nodejs.org/) with [Express.js](https://expressjs.com/)
- **Database**: [PostgreSQL](https://www.postgresql.org/) for relational data, [MongoDB](https://www.mongodb.com/) for document storage
- **Authentication**: JWT-based authentication with role-based access control
- **API**: RESTful API with OpenAPI documentation
- **Real-time**: Socket.IO for live updates and notifications
- **File Storage**: AWS S3 with CloudFront CDN
- **Email Service**: SendGrid with templating
- **Search**: Elasticsearch for advanced content search

### AI Integration
- **NLP**: OpenAI GPT models for content generation and analysis
- **Machine Learning**: TensorFlow for predictive analytics and recommendations
- **Computer Vision**: Custom models for video content analysis
- **Sentiment Analysis**: Student feedback and engagement analysis

### Blockchain
- **Certificate Verification**: Ethereum and Polygon smart contracts
- **Metadata Storage**: IPFS for decentralized certificate data
- **NFT Standards**: ERC-721 implementation for unique certificates
- **Multi-chain Support**: Ethereum, Polygon, Binance Smart Chain, Solana

### DevOps
- **Containerization**: [Docker](https://www.docker.com/) and Kubernetes
- **CI/CD**: GitHub Actions with automated testing
- **Deployment**: Digital Ocean Kubernetes Service
- **Monitoring**: Prometheus and Grafana dashboards
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)
- **Security**: OWASP compliance and regular security audits

## 📚 Documentation

Refer to the following documentation for detailed information:

### API Documentation
- [API Overview](docs/developer-docs/api/overview.md) - General API information
- [Mobile API Reference](docs/developer-docs/api/mobile-api.md) - Mobile-specific API endpoints
- [OpenAPI Specification](docs/api/openapi.yaml) - API specification in OpenAPI format

### Architecture & Implementation
- [System Architecture](docs/architecture/system-architecture.md) - Overall system design
- [Database Schema](docs/database/database-schema.md) - Database structure and relationships
- [Deployment Guide](docs/guides/deployment-guide.md) - Deployment procedures

### Feature Documentation
- [Multi-Provider Video Integration](docs/developer-docs/integrations/video-providers.md) - Video hosting integration
- [Blockchain Certificates](docs/developer-docs/integrations/blockchain.md) - Blockchain verification system
- [AI Integration](docs/developer-docs/integrations/ai-integration.md) - AI-powered features
- [Advanced LMS Features](docs/developer-docs/lms/advanced-features.md) - Advanced learning management features
- [Marketplace](docs/developer-docs/marketplace/overview.md) - Course marketplace ecosystem

### Mobile Documentation
- [Mobile Overview](docs/mobile/overview.md) - Mobile application architecture and features
- [Mobile Development Setup](docs/developer-docs/mobile-development-setup.md) - Setting up mobile development

### Component Documentation
- [Component Library](docs/components/component-library.md) - Frontend component documentation
- [Component Documentation](docs/component-documentation.md) - Detailed component usage

### User Documentation
- [User Guide](docs/guides/user-guide.md) - End-user documentation
- [Operations Guide](docs/guides/operations-guide.md) - Day-to-day operations
- [Mock Data System](docs/implementation/mock-data-system.md) - Development with mock data

## 🧪 Testing

The project includes comprehensive test suites:

- **Unit Tests**: Test individual components and functions
- **Integration Tests**: Test API endpoints and data flow
- **End-to-End Tests**: Test complete user journeys

Run tests with:
```bash
npm test
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please follow the [contributing guidelines](CONTRIBUTING.md) when making changes to the codebase.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgements

- [React.js](https://reactjs.org/)
- [Node.js](https://nodejs.org/)
- [Express.js](https://expressjs.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Redux](https://redux.js.org/)
- [MongoDB](https://www.mongodb.com/)
- [PostgreSQL](https://www.postgresql.org/)

## Next Steps

After setting up the development environment:
1. Initialize Git repository
2. Create frontend and backend applications
3. Configure Docker containers
4. Set up database connections
5. Implement the core features according to the roadmap
