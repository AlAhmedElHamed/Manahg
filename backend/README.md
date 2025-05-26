# CourseFunnels Backend API

This is the backend API for the CourseFunnels application, built with Node.js, Express, PostgreSQL, and MongoDB.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Configure environment variables:
   - Copy `.env.example` to `.env` (or use the existing `.env` file)
   - Update the database credentials and JWT secret as needed

3. Start the development server:
   ```
   npm run dev
   ```

## API Endpoints

### Authentication

- **POST /api/auth/register** - Register a new user
  - Request body: `{ name, email, password }`
  - Response: User object with JWT token

- **POST /api/auth/login** - Login a user
  - Request body: `{ email, password }`
  - Response: User object with JWT token

- **GET /api/auth/me** - Get current user (protected route)
  - Headers: `Authorization: Bearer {token}`
  - Response: User object

### Courses

- **GET /api/courses** - Get all published courses
  - Response: Array of course objects

- **GET /api/courses/:id** - Get course by ID
  - Response: Course object with instructor details

- **POST /api/courses** - Create a new course (protected route)
  - Headers: `Authorization: Bearer {token}`
  - Request body: `{ title, description, price, category, thumbnail }`
  - Response: Created course object

- **PUT /api/courses/:id** - Update a course (protected route, instructor only)
  - Headers: `Authorization: Bearer {token}`
  - Request body: Course fields to update
  - Response: Updated course object

- **DELETE /api/courses/:id** - Delete a course (protected route, instructor only)
  - Headers: `Authorization: Bearer {token}`
  - Response: Success message

## Database Structure

### MongoDB Collections

- **Users** - User accounts and authentication

### PostgreSQL Tables

- Will be implemented for course and transaction data

## Technologies

- Node.js with Express.js
- MongoDB for user data
- PostgreSQL for relational data
- JWT for authentication