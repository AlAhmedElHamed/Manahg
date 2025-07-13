# School-level Analytics API

## Overview

The School-level Analytics API provides detailed analytics data specifically for schools within the CourseFunnels platform. This comprehensive API enables school administrators to access and analyze various metrics related to student performance, course engagement, and overall school activity. The API is designed with security in mind, ensuring that each school can only access its own data.

## Key Features

### School Overview

The School Overview endpoints provide high-level metrics for a comprehensive view of school performance:

- Student and teacher counts
- Retention rates over time
- Engagement trends
- Course completion statistics
- Revenue metrics

### Student Analytics

The Student Analytics endpoints track individual and aggregate student activity:

- Identification of top-performing students
- Student activity patterns
- Course engagement metrics
- Assignment completion rates
- Learning progress tracking

### Course Analytics

The Course Analytics endpoints monitor course-specific data:

- Enrollment statistics
- Completion rates
- Assessment performance
- Content engagement metrics
- Instructor effectiveness

### Engagement Analytics

The Engagement Analytics endpoints measure user activity patterns:

- Session duration averages
- Page views and interaction metrics
- Feature utilization rates
- Device usage distribution
- Peak usage times

## API Reference

### Authentication

All endpoints require authentication using a JWT token with appropriate school-level permissions:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

### Base URL

```
https://api.coursefunnels.com/v1/schools/{schoolId}/analytics
```

### School Overview Endpoints

#### Get School Overview

```
GET /api/schools/{schoolId}/analytics/overview
```

Retrieves high-level metrics for the school.

**Query Parameters:**
- `startDate` (optional): Start date for data range (default: 30 days ago)
- `endDate` (optional): End date for data range (default: today)
- `metrics` (optional): Comma-separated list of specific metrics to include

**Response:**
```json
{
  "success": true,
  "data": {
    "studentCount": 1250,
    "teacherCount": 45,
    "activeUsers": {
      "daily": 850,
      "weekly": 1050,
      "monthly": 1200
    },
    "retentionRate": 0.92,
    "courseCompletionRate": 0.78,
    "averageEngagementScore": 8.5,
    "revenueMetrics": {
      "total": 125000,
      "perStudent": 100,
      "growth": 0.15
    }
  }
}
```

#### Get School Trends

```
GET /api/schools/{schoolId}/analytics/trends
```

Retrieves trend data for the school over time.

**Query Parameters:**
- `startDate` (required): Start date for trend data
- `endDate` (required): End date for trend data
- `interval` (optional): Data point interval (daily, weekly, monthly)
- `metrics` (optional): Comma-separated list of metrics to track

**Response:**
```json
{
  "success": true,
  "data": {
    "intervals": [
      "2023-01-01",
      "2023-01-08",
      "2023-01-15"
    ],
    "metrics": {
      "studentCount": [1200, 1225, 1250],
      "activeUsers": [800, 825, 850],
      "courseCompletionRate": [0.75, 0.76, 0.78],
      "averageEngagementScore": [8.2, 8.3, 8.5]
    }
  }
}
```

### Student Analytics Endpoints

#### Get Top Students

```
GET /api/schools/{schoolId}/analytics/students/top
```

Retrieves data for top-performing students.

**Query Parameters:**
- `limit` (optional): Number of students to return (default: 10)
- `metric` (optional): Metric to rank by (grade, engagement, activity)
- `courseId` (optional): Filter by specific course

**Response:**
```json
{
  "success": true,
  "data": {
    "students": [
      {
        "id": "student-id-1",
        "name": "Jane Smith",
        "email": "jane.smith@example.com",
        "metrics": {
          "averageGrade": 95.5,
          "completionRate": 1.0,
          "engagementScore": 9.8,
          "activeMinutes": 1250
        }
      }
    ]
  }
}
```

#### Get Student Activity

```
GET /api/schools/{schoolId}/analytics/students/activity
```

Retrieves aggregate student activity data.

**Query Parameters:**
- `startDate` (optional): Start date for data range
- `endDate` (optional): End date for data range
- `groupBy` (optional): Group by parameter (course, date, device)

**Response:**
```json
{
  "success": true,
  "data": {
    "totalActiveMinutes": 1250000,
    "averageSessionDuration": 45.5,
    "activityByTime": {
      "morning": 0.25,
      "afternoon": 0.45,
      "evening": 0.30
    },
    "activityByDay": {
      "monday": 0.20,
      "tuesday": 0.18,
      "wednesday": 0.22,
      "thursday": 0.15,
      "friday": 0.15,
      "saturday": 0.05,
      "sunday": 0.05
    }
  }
}
```

### Course Analytics Endpoints

#### Get Course Enrollment Data

```
GET /api/schools/{schoolId}/analytics/courses/enrollment
```

Retrieves enrollment data for courses.

**Query Parameters:**
- `startDate` (optional): Start date for data range
- `endDate` (optional): End date for data range
- `courseId` (optional): Filter by specific course

**Response:**
```json
{
  "success": true,
  "data": {
    "totalEnrollments": 3500,
    "newEnrollments": 250,
    "completedEnrollments": 1800,
    "enrollmentRate": 0.85,
    "topCourses": [
      {
        "id": "course-id-1",
        "title": "Introduction to Biology",
        "enrollments": 350,
        "completionRate": 0.82
      }
    ]
  }
}
```

#### Get Course Completion Rates

```
GET /api/schools/{schoolId}/analytics/courses/completion
```

Retrieves completion data for courses.

**Query Parameters:**
- `startDate` (optional): Start date for data range
- `endDate` (optional): End date for data range
- `courseId` (optional): Filter by specific course

**Response:**
```json
{
  "success": true,
  "data": {
    "overallCompletionRate": 0.78,
    "averageTimeToCompletion": "21 days",
    "completionByProgress": {
      "25%": 0.95,
      "50%": 0.88,
      "75%": 0.82,
      "100%": 0.78
    },
    "courseCompletions": [
      {
        "id": "course-id-1",
        "title": "Introduction to Biology",
        "completionRate": 0.82,
        "averageTimeToCompletion": "18 days"
      }
    ]
  }
}
```

#### Get Assessment Performance

```
GET /api/schools/{schoolId}/analytics/courses/assessments
```

Retrieves assessment performance data.

**Query Parameters:**
- `startDate` (optional): Start date for data range
- `endDate` (optional): End date for data range
- `courseId` (optional): Filter by specific course

**Response:**
```json
{
  "success": true,
  "data": {
    "overallAverageScore": 85.5,
    "submissionRate": 0.92,
    "assessmentsByDifficulty": {
      "easy": {
        "averageScore": 92.5,
        "submissionRate": 0.98
      },
      "medium": {
        "averageScore": 84.2,
        "submissionRate": 0.94
      },
      "hard": {
        "averageScore": 76.8,
        "submissionRate": 0.85
      }
    },
    "topChallenges": [
      {
        "assessmentId": "assessment-id-1",
        "title": "Advanced Genetics Quiz",
        "averageScore": 68.5,
        "submissionRate": 0.75
      }
    ]
  }
}
```

### Engagement Analytics Endpoints

#### Get User Activity Patterns

```
GET /api/schools/{schoolId}/analytics/engagement/activity
```

Retrieves user activity pattern data.

**Query Parameters:**
- `startDate` (optional): Start date for data range
- `endDate` (optional): End date for data range
- `userRole` (optional): Filter by user role (student, teacher)

**Response:**
```json
{
  "success": true,
  "data": {
    "averageSessionDuration": 42.5,
    "averageSessionsPerUser": 5.2,
    "activityByHour": {
      "00": 0.01,
      "01": 0.005,
      // ... other hours
      "23": 0.02
    },
    "activityByDay": {
      "monday": 0.20,
      "tuesday": 0.18,
      "wednesday": 0.22,
      "thursday": 0.15,
      "friday": 0.15,
      "saturday": 0.05,
      "sunday": 0.05
    }
  }
}
```

#### Get Device Usage

```
GET /api/schools/{schoolId}/analytics/engagement/devices
```

Retrieves device usage data.

**Query Parameters:**
- `startDate` (optional): Start date for data range
- `endDate` (optional): End date for data range
- `userRole` (optional): Filter by user role (student, teacher)

**Response:**
```json
{
  "success": true,
  "data": {
    "deviceTypes": {
      "desktop": 0.45,
      "mobile": 0.35,
      "tablet": 0.20
    },
    "browsers": {
      "chrome": 0.55,
      "safari": 0.25,
      "firefox": 0.15,
      "edge": 0.05
    },
    "operatingSystems": {
      "windows": 0.40,
      "macos": 0.25,
      "ios": 0.20,
      "android": 0.15
    }
  }
}
```

## Time-based Filtering

All endpoints support time-based filtering with the following parameters:

- `startDate`: Start date in ISO format (YYYY-MM-DD)
- `endDate`: End date in ISO format (YYYY-MM-DD)

Example:
```
GET /api/schools/{schoolId}/analytics/overview?startDate=2023-01-01&endDate=2023-03-31
```

## Security Considerations

The School-level Analytics API implements several security measures:

1. **Authentication**: All endpoints require a valid JWT token
2. **Authorization**: Access is restricted based on user roles and permissions
3. **School-specific Data Isolation**: Each school can only access its own data
4. **Rate Limiting**: API calls are rate-limited to prevent abuse
5. **Data Anonymization**: Individual student data is anonymized in aggregate reports

## Best Practices

### For API Usage

1. **Use Appropriate Date Ranges**:
   - Keep date ranges reasonable to avoid performance issues
   - For long-term trends, use larger intervals (weekly, monthly)

2. **Filter Data When Possible**:
   - Use query parameters to filter data on the server
   - Request only the specific metrics you need

3. **Cache Common Queries**:
   - Cache frequently accessed data on the client
   - Use ETags for efficient cache validation

4. **Handle Pagination**:
   - For large data sets, use pagination parameters
   - Process paginated results incrementally

### For Data Analysis

1. **Compare Related Metrics**:
   - Look for correlations between different metrics
   - Analyze trends over time rather than point-in-time data

2. **Consider Context**:
   - Account for seasonal variations in data
   - Consider external factors that might influence metrics

3. **Focus on Actionable Insights**:
   - Identify areas for improvement
   - Track the impact of changes over time

## Integration with Other Features

The School-level Analytics API integrates with several other CourseFunnels features:

- **Dashboard**: Powers the analytics dashboard for school administrators
- **Reporting System**: Provides data for custom reports
- **Notification System**: Triggers alerts based on analytics thresholds
- **Predictive Analytics**: Supplies historical data for predictions
- **Cross-school Comparison**: Provides school-specific data for platform-level comparisons
