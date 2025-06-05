# API Overview

This document provides an overview of the CourseFunnels API, which allows developers to integrate with and extend the platform's functionality.

## Introduction

The CourseFunnels API is a RESTful API that uses standard HTTP methods and returns JSON responses. It provides access to resources such as courses, users, funnels, analytics, and more.

## Base URL

All API requests should be made to the following base URL:

```
https://api.coursefunnels.com/v1
```

For local development environments, use:

```
http://localhost:5000/api/v1
```

## Authentication

The CourseFunnels API uses JWT (JSON Web Tokens) for authentication. To authenticate API requests, you need to include an `Authorization` header with a valid token:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

To obtain a token, make a POST request to the `/auth/login` endpoint with valid credentials.

## Rate Limiting

API requests are rate-limited to prevent abuse. The current limits are:

- 100 requests per minute for authenticated users
- 20 requests per minute for unauthenticated requests

Rate limit information is included in the response headers:

- `X-RateLimit-Limit`: Maximum number of requests allowed in the current period
- `X-RateLimit-Remaining`: Number of requests remaining in the current period
- `X-RateLimit-Reset`: Time when the rate limit will reset (Unix timestamp)

## Response Format

All API responses are returned in JSON format. Successful responses typically include:

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```

Error responses include:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Description of the error"
  }
}
```

## Common HTTP Status Codes

- `200 OK`: Request succeeded
- `201 Created`: Resource was successfully created
- `400 Bad Request`: Invalid request parameters
- `401 Unauthorized`: Authentication failed
- `403 Forbidden`: Authenticated but not authorized
- `404 Not Found`: Resource not found
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server-side error

## API Versioning

The API version is included in the URL path (e.g., `/v1/`). When breaking changes are introduced, a new API version will be released, and older versions will be maintained for a deprecation period.

## Available Endpoints

The CourseFunnels API is organized into the following categories:

- [Authentication](endpoints/authentication.md)
- [Users](endpoints/users.md)
- [Courses](endpoints/courses.md)
- [Funnels](endpoints/funnels.md)
- [Analytics](endpoints/analytics.md)
- [A/B Testing](endpoints/ab-testing.md)
- [Content Management](endpoints/content.md)
- [Marketing](endpoints/marketing.md)
- [Media](endpoints/media.md)
- [Quizzes](endpoints/quizzes.md)
- [Certificates](endpoints/certificates.md)
- [Gamification](endpoints/gamification.md)
- [Billing](endpoints/billing.md)
- [Subscriptions](endpoints/subscriptions.md)
- [Enrollment](endpoints/enrollment.md)
- [Discussion](endpoints/discussion.md)
- [LTI Integration](endpoints/lti.md)
- [Audit Logs](endpoints/audit-logs.md)
- [AI Features](endpoints/ai.md)

## SDK and Client Libraries

We provide official client libraries for easy integration:

- [JavaScript/Node.js](https://github.com/AlAhmedElHamed/coursefunnels/tree/master/sdk/js)
- [Python](https://github.com/AlAhmedElHamed/coursefunnels/tree/master/sdk/python)
- [PHP](https://github.com/AlAhmedElHamed/coursefunnels/tree/master/sdk/php)

## API Explorer

You can interactively explore the API using our [API Explorer](https://api.coursefunnels.com/explorer) tool, which provides a graphical interface for making API requests and viewing responses.

## Webhooks

CourseFunnels supports webhooks for real-time notifications about events in your account. See the [Webhooks Documentation](webhooks.md) for details.

## Support

If you have questions or need assistance with the API, please contact our developer support team at api-support@coursefunnels.com.
