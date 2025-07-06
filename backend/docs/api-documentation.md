# CourseFunnels SaaS Dashboard API Documentation

This document provides comprehensive documentation for all API endpoints implemented for the CourseFunnels SaaS Dashboard.

## Table of Contents

1. [Authentication](#authentication)
2. [Tenant Management](#tenant-management)
3. [Sales Insights](#sales-insights)
4. [Revenue Insights](#revenue-insights)
5. [Course Insights](#course-insights)
6. [Student Reports](#student-reports)
7. [Course Reports](#course-reports)
8. [Financial Insights](#financial-insights)
9. [Student Engagement](#student-engagement)
10. [Help & Documentation](#help-documentation)

## Authentication

All API endpoints (except authentication endpoints) require a valid JWT token in the Authorization header.

```
Authorization: Bearer <token>
```

## Tenant Management

### Get All Tenants

```
GET /api/tenants
```

**Access:** Superadmin only

**Query Parameters:**
- `page` (optional): Page number for pagination (default: 1)
- `limit` (optional): Number of items per page (default: 10)
- `sortBy` (optional): Field to sort by (default: 'createdAt')
- `sortOrder` (optional): Sort order, 'asc' or 'desc' (default: 'desc')
- `search` (optional): Search term for tenant name or domain
- `status` (optional): Filter by tenant status

**Response:**
```json
{
  "tenants": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "pages": 10
  }
}
```

### Get Tenant by ID

```
GET /api/tenants/:id
```

**Access:** Superadmin only

**Response:**
```json
{
  "tenant": {
    "id": "...",
    "name": "...",
    "domain": "...",
    "status": "...",
    "plan": "...",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### Create Tenant

```
POST /api/tenants
```

**Access:** Superadmin only

**Request Body:**
```json
{
  "name": "Tenant Name",
  "domain": "tenant-domain",
  "status": "active",
  "plan": "basic",
  "contactInfo": {
    "email": "admin@example.com",
    "phone": "1234567890"
  },
  "theme": {
    "primaryColor": "#ffffff",
    "secondaryColor": "#000000",
    "logo": "url-to-logo"
  }
}
```

**Response:**
```json
{
  "message": "Tenant created successfully",
  "tenant": {
    "id": "...",
    "name": "...",
    "domain": "...",
    "status": "...",
    "plan": "...",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### Update Tenant

```
PUT /api/tenants/:id
```

**Access:** Superadmin only

**Request Body:**
```json
{
  "name": "Updated Tenant Name",
  "status": "active",
  "plan": "premium"
}
```

**Response:**
```json
{
  "message": "Tenant updated successfully",
  "tenant": {
    "id": "...",
    "name": "...",
    "domain": "...",
    "status": "...",
    "plan": "...",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### Delete Tenant

```
DELETE /api/tenants/:id
```

**Access:** Superadmin only

**Response:**
```json
{
  "message": "Tenant deleted successfully"
}
```

### Get Tenant Dashboard Overview

```
GET /api/tenants/:id/dashboard
```

**Access:** Superadmin only

**Response:**
```json
{
  "overview": {
    "schools": 10,
    "users": 500,
    "courses": 50,
    "revenue": 10000,
    "activeUsers": 300,
    "recentActivity": [...]
  }
}
```

### Get Tenant Form Data

```
GET /api/tenants/form-data
```

**Access:** Superadmin only

**Response:**
```json
{
  "subscriptionPlans": ["basic", "premium", "enterprise"],
  "adminUsers": [...],
  "countries": [...],
  "statusOptions": ["active", "inactive", "suspended", "pending"],
  "planOptions": [...]
}
```

### Check Domain Availability

```
GET /api/tenants/check-domain/:domain
```

**Access:** Superadmin only

**Response:**
```json
{
  "available": true
}
```

### Validate Tenant Before Delete

```
GET /api/tenants/:id/validate-delete
```

**Access:** Superadmin only

**Response:**
```json
{
  "canDelete": true,
  "dependencies": {
    "schools": 0,
    "users": 0
  }
}
```

### Update Tenant Status

```
PUT /api/tenants/:id/status
```

**Access:** Superadmin only

**Request Body:**
```json
{
  "status": "active"
}
```

**Response:**
```json
{
  "message": "Tenant status updated successfully",
  "tenant": {
    "id": "...",
    "status": "active",
    "updatedAt": "..."
  }
}
```

### Get Tenant Theme

```
GET /api/tenants/:id/theme
```

**Access:** Superadmin only

**Response:**
```json
{
  "theme": {
    "primaryColor": "#ffffff",
    "secondaryColor": "#000000",
    "logo": "url-to-logo"
  }
}
```

### Update Tenant Theme

```
PUT /api/tenants/:id/theme
```

**Access:** Superadmin only

**Request Body:**
```json
{
  "primaryColor": "#ffffff",
  "secondaryColor": "#000000",
  "logo": "url-to-logo"
}
```

**Response:**
```json
{
  "message": "Tenant theme updated successfully",
  "theme": {
    "primaryColor": "#ffffff",
    "secondaryColor": "#000000",
    "logo": "url-to-logo"
  }
}
```

## Sales Insights

### Get Sales Overview

```
GET /api/insights/sales/overview
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "totalSales": 10000,
  "salesCount": 500,
  "averageOrderValue": 200,
  "conversionRate": 0.05,
  "topSellingCourses": [...],
  "salesByPeriod": [...]
}
```

### Get Sales by Course

```
GET /api/insights/sales/by-course
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)
- `courseId` (optional): Filter by course ID

**Response:**
```json
{
  "courses": [
    {
      "courseId": "...",
      "courseName": "...",
      "totalSales": 5000,
      "salesCount": 250,
      "conversionRate": 0.05
    }
  ]
}
```

### Get Sales Funnel

```
GET /api/insights/sales/funnel
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)
- `courseId` (optional): Filter by course ID

**Response:**
```json
{
  "stages": [
    {
      "name": "Visitors",
      "count": 10000
    },
    {
      "name": "Product Views",
      "count": 5000
    },
    {
      "name": "Add to Cart",
      "count": 2000
    },
    {
      "name": "Checkout Started",
      "count": 1000
    },
    {
      "name": "Purchases",
      "count": 500
    }
  ],
  "conversionRates": {
    "visitorToProduct": 0.5,
    "productToCart": 0.4,
    "cartToCheckout": 0.5,
    "checkoutToPurchase": 0.5,
    "overallConversion": 0.05
  }
}
```

## Revenue Insights

### Get Revenue Overview

```
GET /api/insights/revenue/overview
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)
- `period` (optional): Group by period ('day', 'week', 'month', 'year')

**Response:**
```json
{
  "totalRevenue": 100000,
  "revenueByPeriod": [...],
  "averageRevenuePerUser": 200,
  "revenueGrowth": 0.15,
  "projectedRevenue": 120000
}
```

### Get Revenue by Course

```
GET /api/insights/revenue/by-course
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "courses": [
    {
      "courseId": "...",
      "courseName": "...",
      "revenue": 50000,
      "percentageOfTotal": 0.5,
      "growth": 0.1
    }
  ]
}
```

### Get Revenue Forecast

```
GET /api/insights/revenue/forecast
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `months` (optional): Number of months to forecast (default: 6)

**Response:**
```json
{
  "forecast": [
    {
      "month": "2023-07",
      "predictedRevenue": 20000,
      "lowerBound": 18000,
      "upperBound": 22000
    }
  ]
}
```

## Course Insights

### Get Course Performance Overview

```
GET /api/insights/courses/performance
```

**Access:** Admin, SchoolAdmin, Instructor

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `courseId` (optional): Filter by course ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "totalEnrollments": 1000,
  "completionRate": 0.7,
  "averageRating": 4.5,
  "totalRevenue": 50000,
  "engagementScore": 0.8
}
```

### Get Course Completion Analytics

```
GET /api/insights/courses/completion
```

**Access:** Admin, SchoolAdmin, Instructor

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `courseId` (optional): Filter by course ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "overallCompletionRate": 0.7,
  "completionByModule": [...],
  "averageTimeToComplete": "14 days",
  "dropoffPoints": [...]
}
```

## Student Reports

### Get Student Overview

```
GET /api/insights/student-reports/overview
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "totalStudents": 5000,
  "activeStudents": 3000,
  "newStudents": 500,
  "studentRetentionRate": 0.8,
  "averageCoursesPerStudent": 2.5,
  "studentsByCountry": [...]
}
```

### Get Student Engagement Metrics

```
GET /api/insights/student-reports/engagement
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "averageSessionDuration": "45 minutes",
  "averageSessionsPerWeek": 3.5,
  "mostEngagedTimeOfDay": "evening",
  "mostEngagedDayOfWeek": "weekend",
  "engagementTrend": [...]
}
```

### Get Student Performance

```
GET /api/insights/student-reports/performance
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `courseId` (optional): Filter by course ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "averageQuizScore": 0.85,
  "averageAssignmentScore": 0.8,
  "performanceDistribution": [...],
  "topPerformingStudents": [...]
}
```

## Course Reports

### Get Course Reports

```
GET /api/insights/course-reports
```

**Access:** Admin, SchoolAdmin, Instructor

**Query Parameters:**
- `page` (optional): Page number for pagination (default: 1)
- `limit` (optional): Number of items per page (default: 10)
- `sortBy` (optional): Field to sort by (default: 'createdAt')
- `sortOrder` (optional): Sort order, 'asc' or 'desc' (default: 'desc')
- `schoolId` (optional): Filter by school ID
- `courseId` (optional): Filter by course ID
- `reportType` (optional): Filter by report type
- `period` (optional): Filter by period

**Response:**
```json
{
  "reports": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "pages": 10
  }
}
```

### Get Course Report by ID

```
GET /api/insights/course-reports/:id
```

**Access:** Admin, SchoolAdmin, Instructor

**Response:**
```json
{
  "report": {
    "id": "...",
    "courseId": "...",
    "courseName": "...",
    "reportType": "...",
    "period": "...",
    "dateRange": {
      "startDate": "...",
      "endDate": "..."
    },
    "enrollment": {...},
    "completion": {...},
    "engagement": {...},
    "performance": {...},
    "revenue": {...},
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### Create Course Report

```
POST /api/insights/course-reports
```

**Access:** Admin, SchoolAdmin

**Request Body:**
```json
{
  "courseId": "...",
  "reportType": "comprehensive",
  "period": "monthly",
  "dateRange": {
    "startDate": "2023-01-01",
    "endDate": "2023-01-31"
  }
}
```

**Response:**
```json
{
  "message": "Course report created successfully",
  "report": {...}
}
```

### Update Course Report

```
PUT /api/insights/course-reports/:id
```

**Access:** Admin, SchoolAdmin

**Request Body:**
```json
{
  "reportType": "performance",
  "period": "weekly",
  "dateRange": {
    "startDate": "2023-01-01",
    "endDate": "2023-01-07"
  }
}
```

**Response:**
```json
{
  "message": "Course report updated successfully",
  "report": {...}
}
```

### Delete Course Report

```
DELETE /api/insights/course-reports/:id
```

**Access:** Admin, SchoolAdmin

**Response:**
```json
{
  "message": "Course report deleted successfully"
}
```

### Generate Course Report

```
POST /api/insights/course-reports/generate
```

**Access:** Admin, SchoolAdmin

**Request Body:**
```json
{
  "courseId": "...",
  "reportType": "comprehensive",
  "period": "monthly",
  "startDate": "2023-01-01",
  "endDate": "2023-01-31"
}
```

**Response:**
```json
{
  "message": "Course report generated successfully",
  "report": {...}
}
```

### Get Course Report Summary

```
GET /api/insights/course-reports/summary/:courseId
```

**Access:** Admin, SchoolAdmin, Instructor

**Response:**
```json
{
  "summary": {
    "totalEnrollments": 1000,
    "completionRate": 0.7,
    "averageEngagementScore": 0.8,
    "averageQuizScore": 0.85,
    "totalRevenue": 50000
  }
}
```

## Financial Insights

### Get Financial Overview

```
GET /api/insights/financial/overview
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)
- `period` (optional): Group by period ('day', 'week', 'month', 'year')

**Response:**
```json
{
  "totalRevenue": 100000,
  "totalExpenses": 50000,
  "netProfit": 50000,
  "profitMargin": 0.5,
  "revenueByPeriod": [...],
  "expensesByPeriod": [...],
  "profitByPeriod": [...]
}
```

### Get Revenue Breakdown

```
GET /api/insights/financial/revenue-breakdown
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "byCourse": [...],
  "bySubscriptionPlan": [...],
  "byPaymentMethod": [...],
  "byCountry": [...]
}
```

### Get Expense Breakdown

```
GET /api/insights/financial/expense-breakdown
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "byCategory": [...],
  "byVendor": [...],
  "byMonth": [...]
}
```

### Get Financial Metrics

```
GET /api/insights/financial/metrics
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "cac": 50,
  "ltv": 200,
  "ltvCacRatio": 4,
  "mrr": 10000,
  "arr": 120000,
  "churnRate": 0.05
}
```

## Student Engagement

### Get Engagement Overview

```
GET /api/insights/student-engagement/overview
```

**Access:** Admin, SchoolAdmin, Instructor

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `courseId` (optional): Filter by course ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "averageEngagementScore": 0.8,
  "activeStudentsPercentage": 0.7,
  "averageSessionDuration": "45 minutes",
  "averageSessionsPerWeek": 3.5,
  "engagementTrend": [...]
}
```

### Get Content Engagement

```
GET /api/insights/student-engagement/content
```

**Access:** Admin, SchoolAdmin, Instructor

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `courseId` (optional): Filter by course ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)

**Response:**
```json
{
  "mostEngagingContent": [...],
  "leastEngagingContent": [...],
  "averageTimePerLesson": [...],
  "contentCompletionRates": [...]
}
```

### Get Student Activity

```
GET /api/insights/student-engagement/activity
```

**Access:** Admin, SchoolAdmin, Instructor

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `courseId` (optional): Filter by course ID
- `startDate` (optional): Start date for data range (ISO format)
- `endDate` (optional): End date for data range (ISO format)
- `studentId` (optional): Filter by student ID

**Response:**
```json
{
  "activityByTimeOfDay": [...],
  "activityByDayOfWeek": [...],
  "activityByDeviceType": [...],
  "recentActivity": [...]
}
```

### Get Engagement Segments

```
GET /api/insights/student-engagement/segments
```

**Access:** Admin, SchoolAdmin

**Query Parameters:**
- `schoolId` (optional): Filter by school ID
- `courseId` (optional): Filter by course ID

**Response:**
```json
{
  "segments": [
    {
      "name": "Highly Engaged",
      "percentage": 0.3,
      "characteristics": [...]
    },
    {
      "name": "Moderately Engaged",
      "percentage": 0.4,
      "characteristics": [...]
    },
    {
      "name": "Low Engagement",
      "percentage": 0.2,
      "characteristics": [...]
    },
    {
      "name": "At Risk",
      "percentage": 0.1,
      "characteristics": [...]
    }
  ]
}
```

## Help & Documentation

### Get All Help Documents

```
GET /api/help
```

**Access:** All authenticated users

**Query Parameters:**
- `page` (optional): Page number for pagination (default: 1)
- `limit` (optional): Number of items per page (default: 10)
- `sortBy` (optional): Field to sort by (default: 'createdAt')
- `sortOrder` (optional): Sort order, 'asc' or 'desc' (default: 'desc')
- `category` (optional): Filter by category
- `featured` (optional): Filter by featured status (boolean)

**Response:**
```json
{
  "documents": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "pages": 10
  }
}
```

### Get Help Document by ID

```
GET /api/help/:id
```

**Access:** All authenticated users

**Response:**
```json
{
  "document": {
    "id": "...",
    "title": "...",
    "content": "...",
    "category": "...",
    "tags": [...],
    "helpfulCount": 50,
    "notHelpfulCount": 5,
    "featured": true,
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### Search Help Documents

```
GET /api/help/search
```

**Access:** All authenticated users

**Query Parameters:**
- `query`: Search term
- `category` (optional): Filter by category

**Response:**
```json
{
  "results": [...],
  "totalResults": 20
}
```

### Get Help Categories

```
GET /api/help/categories
```

**Access:** All authenticated users

**Response:**
```json
{
  "categories": [
    {
      "name": "Getting Started",
      "documentCount": 10
    },
    {
      "name": "Course Creation",
      "documentCount": 15
    }
  ]
}
```

### Create Help Document

```
POST /api/help
```

**Access:** Admin only

**Request Body:**
```json
{
  "title": "How to Create a Course",
  "content": "Step-by-step guide...",
  "category": "Course Creation",
  "tags": ["course", "creation", "guide"],
  "featured": false
}
```

**Response:**
```json
{
  "message": "Help document created successfully",
  "document": {...}
}
```

### Update Help Document

```
PUT /api/help/:id
```

**Access:** Admin only

**Request Body:**
```json
{
  "title": "Updated Title",
  "content": "Updated content...",
  "category": "Getting Started",
  "tags": ["updated", "guide"],
  "featured": true
}
```

**Response:**
```json
{
  "message": "Help document updated successfully",
  "document": {...}
}
```

### Delete Help Document

```
DELETE /api/help/:id
```

**Access:** Admin only

**Response:**
```json
{
  "message": "Help document deleted successfully"
}
```

### Mark Document as Helpful

```
POST /api/help/:id/helpful
```

**Access:** All authenticated users

**Response:**
```json
{
  "message": "Document marked as helpful",
  "helpfulCount": 51
}
```

### Mark Document as Not Helpful

```
POST /api/help/:id/not-helpful
```

**Access:** All authenticated users

**Response:**
```json
{
  "message": "Document marked as not helpful",
  "notHelpfulCount": 6
}
```

### Get Featured Documents

```
GET /api/help/featured
```

**Access:** All authenticated users

**Response:**
```json
{
  "documents": [...]
}
```

### Get Popular Documents

```
GET /api/help/popular
```

**Access:** All authenticated users

**Response:**
```json
{
  "documents": [...]
}
```
