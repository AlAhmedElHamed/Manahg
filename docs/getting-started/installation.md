# Installation Guide

This guide will walk you through the process of installing and setting up CourseFunnels on your system.

## System Requirements

- Node.js v14+ 
- MongoDB v4.4+
- Redis (for session management and caching)
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/alahmedelhamed/coursefunnels.git
cd coursefunnels
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 3. Configure Environment Variables

Create `.env` files in both the backend and frontend directories:

**Backend .env file:**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/coursefunnels
JWT_SECRET=your_jwt_secret_key
REDIS_URL=redis://localhost:6379
```

**Frontend .env file:**
```
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Initialize the Database

```bash
cd backend
npm run db:init
```

### 5. Start the Development Servers

```bash
# Start backend server
cd backend
npm run dev

# In a separate terminal, start frontend server
cd frontend
npm start
```

## Verification

After installation, you should be able to access:

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## Next Steps

Once you have successfully installed CourseFunnels, proceed to the [Quick Start Guide](quick-start.md) to learn how to use the platform.

## Troubleshooting

If you encounter any issues during installation, please check the following:

1. Ensure MongoDB and Redis services are running
2. Verify that all required ports are available
3. Check the logs for specific error messages
4. Consult our [FAQ](faq.md) for common issues and solutions
