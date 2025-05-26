# 🚀 CourseFunnels

<div align="center">

![CourseFunnels Logo](frontend/public/logo192.png)

**A powerful SaaS platform enabling educators and course creators to build high-converting sales funnels, manage course content, and process payments seamlessly.**

[![GitHub license](https://img.shields.io/github/license/AlAhmedElHamed/coursefunnels)](https://github.com/AlAhmedElHamed/coursefunnels/blob/master/LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/AlAhmedElHamed/coursefunnels/pulls)

</div>

## 📋 Overview

CourseFunnels is a comprehensive platform designed to help course creators, educators, and digital product sellers maximize their sales through optimized marketing funnels, seamless course delivery, and integrated payment processing.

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

## 📁 Project Structure

```
coursefunnels/
├── frontend/           # React.js frontend application
├── backend/            # Node.js backend API
├── scripts/            # Utility scripts for development
│   ├── auto-fix-hooks.mjs    # Fix React hook dependency issues
│   ├── auto-fix-lints.mjs    # Fix common lint issues
│   └── platform-scripts/     # Platform-specific scripts
├── docs/               # Project documentation
│   ├── api/            # API documentation
│   ├── architecture/   # System architecture
│   ├── design/         # UI/UX design assets
│   └── platform/       # Platform documentation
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

## 🏗️ Technical Architecture

### Frontend
- **Framework**: [React.js](https://reactjs.org/) with [Tailwind CSS](https://tailwindcss.com/)
- **State Management**: [Redux](https://redux.js.org/) with [Redux Toolkit](https://redux-toolkit.js.org/)
- **Routing**: [React Router](https://reactrouter.com/)
- **Internationalization**: Custom i18n implementation
- **UI Components**: Custom component library

### Backend
- **Framework**: [Node.js](https://nodejs.org/) with [Express.js](https://expressjs.com/)
- **Database**: [PostgreSQL](https://www.postgresql.org/) for relational data, [MongoDB](https://www.mongodb.com/) for document storage
- **Authentication**: JWT-based authentication
- **API**: RESTful API with OpenAPI documentation

### DevOps
- **Containerization**: [Docker](https://www.docker.com/)
- **CI/CD**: GitHub Actions
- **Deployment**: Digital Ocean
- **Monitoring**: Custom monitoring solution

## 📚 Documentation

Refer to the following documentation for detailed information:

- [API Documentation](docs/api/openapi.yaml) - API endpoints and usage
- [System Architecture](docs/architecture/system-architecture.md) - Overall system design
- [Component Library](docs/components/component-library.md) - Frontend component documentation
- [Database Schema](docs/database/database-schema.md) - Database structure and relationships
- [User Guide](docs/guides/user-guide.md) - End-user documentation
- [Deployment Guide](docs/guides/deployment-guide.md) - Deployment procedures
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
