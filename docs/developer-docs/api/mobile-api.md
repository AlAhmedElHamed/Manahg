# Mobile API Reference

**Current Status: Phase 9.5 Implementation**

This document provides comprehensive documentation for the mobile-specific API endpoints implemented as part of Phase 9.5 mobile app development. The API has been enhanced with push notifications, offline data synchronization, and improved device management capabilities.

## Base URL

All mobile API requests should be made to the following base URL:

```
https://api.coursefunnels.com/v1/mobile
```

For local development environments, use:

```
http://localhost:5000/api/v1/mobile
```

## Authentication

Mobile applications use the same JWT authentication mechanism as the web platform with additional device-specific security:

```
Authorization: Bearer YOUR_JWT_TOKEN
Device-ID: UNIQUE_DEVICE_IDENTIFIER
```

## Mobile-Specific Headers

The following headers are required for mobile API requests:

- `App-Version`: Current version of the mobile app
- `Platform`: Either "ios" or "android"
- `Device-Model`: Device model information
- `OS-Version`: Operating system version

## Mobile API Endpoints

### Authentication

#### Register Device

```
POST /mobile/auth/register-device
```

Registers a new mobile device and returns a device token.

**Request Body:**
```json
{
  "deviceId": "unique-device-identifier",
  "platform": "ios|android",
  "model": "iPhone 13 Pro|Samsung Galaxy S21",
  "osVersion": "15.0|12.0",
  "pushToken": "firebase-fcm-token"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "deviceToken": "device-token-for-future-requests",
    "expiresAt": "2023-12-31T23:59:59Z"
  }
}
```

#### Mobile Login

```
POST /mobile/auth/login
```

Authenticates a user on a mobile device.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password",
  "deviceToken": "device-token-from-register-device"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt-auth-token",
    "refreshToken": "refresh-token",
    "user": {
      "id": "user-id",
      "name": "User Name",
      "email": "user@example.com",
      "role": "student|instructor|admin"
    },
    "expiresAt": "2023-12-31T23:59:59Z"
  }
}
```

#### Biometric Authentication Setup

```
POST /mobile/auth/biometric/setup
```

Sets up biometric authentication for a device.

**Request Body:**
```json
{
  "deviceToken": "device-token",
  "biometricPublicKey": "public-key-for-biometric-auth"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "biometricEnabled": true,
    "biometricId": "biometric-identifier"
  }
}
```

#### Biometric Authentication Login

```
POST /mobile/auth/biometric/login
```

Authenticates using biometric credentials.

**Request Body:**
```json
{
  "deviceToken": "device-token",
  "biometricId": "biometric-identifier",
  "biometricSignature": "signature-from-biometric-auth"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt-auth-token",
    "refreshToken": "refresh-token",
    "expiresAt": "2023-12-31T23:59:59Z"
  }
}
```

### Content Management

#### Get Offline Content

```
GET /mobile/content/offline
```

Retrieves content available for offline access.

**Query Parameters:**
- `courseId` (optional): Filter by course
- `type` (optional): Content type (video, document, quiz)
- `limit` (optional): Number of items to return
- `offset` (optional): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "content-id",
        "title": "Content Title",
        "type": "video|document|quiz",
        "size": 15000000,
        "duration": 1800,
        "downloadUrl": "https://cdn.coursefunnels.com/content/download/id",
        "thumbnailUrl": "https://cdn.coursefunnels.com/thumbnails/id.jpg",
        "courseId": "course-id",
        "moduleId": "module-id",
        "lastUpdated": "2023-10-15T14:30:00Z"
      }
    ],
    "total": 50,
    "limit": 10,
    "offset": 0
  }
}
```

#### Download Content

```
POST /mobile/content/download
```

Initiates content download for offline access.

**Request Body:**
```json
{
  "contentId": "content-id",
  "quality": "high|medium|low"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "downloadId": "download-job-id",
    "estimatedSize": 15000000,
    "downloadUrl": "https://cdn.coursefunnels.com/content/download/id",
    "expiresAt": "2023-12-31T23:59:59Z"
  }
}
```

#### Sync Progress

```
POST /mobile/content/sync-progress
```

Synchronizes offline learning progress with the server.

**Request Body:**
```json
{
  "progressData": [
    {
      "contentId": "content-id",
      "progress": 0.75,
      "completedAt": "2023-10-15T14:30:00Z",
      "timeSpent": 1200,
      "offlineId": "local-tracking-id"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "syncedItems": 1,
    "failedItems": 0,
    "lastSyncedAt": "2023-10-15T14:35:00Z"
  }
}
```

### Notifications

#### Get Notifications

```
GET /mobile/notifications
```

Retrieves notifications for the current user.

**Query Parameters:**
- `read` (optional): Filter by read status (true/false)
- `type` (optional): Notification type
- `limit` (optional): Number of items to return
- `offset` (optional): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "notification-id",
        "title": "Notification Title",
        "message": "Notification message content",
        "type": "course|assignment|announcement|system",
        "read": false,
        "createdAt": "2023-10-15T14:30:00Z",
        "data": {
          "courseId": "course-id",
          "assignmentId": "assignment-id"
        }
      }
    ],
    "unreadCount": 5,
    "total": 20,
    "limit": 10,
    "offset": 0
  }
}
```

#### Update Notification Status

```
PUT /mobile/notifications/:id
```

Updates the status of a notification.

**Request Body:**
```json
{
  "read": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "notification-id",
    "read": true,
    "readAt": "2023-10-15T14:35:00Z"
  }
}
```

#### Update Notification Preferences

```
PUT /mobile/notifications/preferences
```

Updates notification preferences for the current user.

**Request Body:**
```json
{
  "preferences": {
    "courseAnnouncements": true,
    "assignmentReminders": true,
    "dueDateReminders": true,
    "gradePosting": true,
    "discussionReplies": false,
    "marketingNotifications": false
  },
  "quietHours": {
    "enabled": true,
    "start": "22:00",
    "end": "08:00",
    "timezone": "America/New_York"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "preferences": {
      "courseAnnouncements": true,
      "assignmentReminders": true,
      "dueDateReminders": true,
      "gradePosting": true,
      "discussionReplies": false,
      "marketingNotifications": false
    },
    "quietHours": {
      "enabled": true,
      "start": "22:00",
      "end": "08:00",
      "timezone": "America/New_York"
    },
    "updatedAt": "2023-10-15T14:35:00Z"
  }
}
```

### Mobile Payments

#### Get Available Products

```
GET /mobile/payments/products
```

Retrieves products available for purchase.

**Query Parameters:**
- `type` (optional): Product type (subscription, course, bundle)
- `platform` (optional): ios or android

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "product-id",
        "title": "Product Title",
        "description": "Product description",
        "type": "subscription|course|bundle",
        "price": 19.99,
        "currency": "USD",
        "platformProductId": {
          "ios": "com.coursefunnels.product1",
          "android": "product_1"
        },
        "features": [
          "Feature 1",
          "Feature 2"
        ],
        "trialDays": 7
      }
    ]
  }
}
```

#### Verify Purchase

```
POST /mobile/payments/verify
```

Verifies and records an in-app purchase.

**Request Body:**
```json
{
  "platform": "ios|android",
  "productId": "product-id",
  "transactionId": "platform-transaction-id",
  "receipt": "purchase-receipt-data"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "verified": true,
    "purchaseId": "purchase-id",
    "expiresAt": "2023-12-31T23:59:59Z",
    "productAccess": [
      {
        "id": "course-id",
        "type": "course",
        "title": "Course Title"
      }
    ]
  }
}
```

### QR Code Scanner

#### Scan QR Code

```
POST /mobile/qr/scan
```

Processes a scanned QR code.

**Request Body:**
```json
{
  "qrData": "scanned-qr-code-data",
  "location": {
    "latitude": 40.7128,
    "longitude": -74.0060
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "type": "certificate|event|course|resource",
    "action": "view|register|download|verify",
    "title": "Item Title",
    "description": "Item Description",
    "url": "https://coursefunnels.com/item/id",
    "resourceId": "resource-id"
  }
}
```

#### Generate QR Code

```
POST /mobile/qr/generate
```

Generates a QR code for sharing.

**Request Body:**
```json
{
  "type": "certificate|event|course|resource",
  "resourceId": "resource-id",
  "expiresAt": "2023-12-31T23:59:59Z"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "qrCodeUrl": "https://cdn.coursefunnels.com/qr/id.png",
    "qrCodeData": "encoded-qr-data",
    "expiresAt": "2023-12-31T23:59:59Z"
  }
}
```

## Mobile API Status Codes

In addition to standard HTTP status codes, the mobile API uses the following custom status codes in the response:

- `1000`: Success
- `1001`: Partial success
- `2000`: Authentication required
- `2001`: Invalid credentials
- `2002`: Device not registered
- `2003`: Biometric authentication failed
- `3000`: Network error
- `3001`: Sync conflict
- `4000`: Content not available offline
- `4001`: Storage limit exceeded
- `5000`: Payment verification failed
- `5001`: Subscription expired
- `6000`: QR code invalid or expired

### Push Notification System

#### Get User Notifications

```
GET /mobile/notifications
```

Retrieve notifications for the authenticated user.

**Query Parameters:**
- `read` (optional): Filter by read status (true/false)
- `type` (optional): Notification type
- `limit` (optional): Number of items to return (default: 20)
- `offset` (optional): Pagination offset (default: 0)

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "notification-id",
        "type": "course_announcement|assignment_due|grade_posted|message_received",
        "title": "Notification Title",
        "message": "Notification message content",
        "read": false,
        "createdAt": "2023-12-15T10:30:00Z",
        "metadata": {
          "courseId": "course-id",
          "assignmentId": "assignment-id"
        }
      }
    ],
    "total": 42,
    "unreadCount": 5
  }
}
```

#### Mark Notification as Read

```
PUT /mobile/notifications/:notificationId/read
```

Mark a specific notification as read.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "notification-id",
    "read": true,
    "readAt": "2023-12-15T10:35:00Z"
  }
}
```

#### Update Notification Preferences

```
PUT /mobile/notifications/preferences
```

Update user notification preferences.

**Request Body:**
```json
{
  "preferences": {
    "course_announcement": true,
    "assignment_due": true,
    "grade_posted": true,
    "message_received": false
  },
  "quietHours": {
    "enabled": true,
    "start": "22:00",
    "end": "07:00",
    "timezone": "America/New_York"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "preferences": {
      "course_announcement": true,
      "assignment_due": true,
      "grade_posted": true,
      "message_received": false
    },
    "quietHours": {
      "enabled": true,
      "start": "22:00",
      "end": "07:00",
      "timezone": "America/New_York"
    }
  }
}
```

### Offline Data Synchronization

#### Get Offline Course Data

```
GET /mobile/offline/courses/:courseId
```

Retrieve course data for offline use.

**Query Parameters:**
- `includeContent` (optional): Include full content (default: false)
- `includeAssignments` (optional): Include assignments (default: true)
- `includeDiscussions` (optional): Include discussions (default: false)

**Response:**
```json
{
  "success": true,
  "data": {
    "course": {
      "id": "course-id",
      "title": "Course Title",
      "description": "Course description",
      "modules": [
        {
          "id": "module-id",
          "title": "Module Title",
          "items": [
            {
              "id": "item-id",
              "title": "Item Title",
              "type": "video|document|quiz",
              "content": "Content data or URL",
              "offlineAvailable": true
            }
          ]
        }
      ],
      "assignments": [
        {
          "id": "assignment-id",
          "title": "Assignment Title",
          "dueDate": "2023-12-20T23:59:59Z",
          "points": 100,
          "instructions": "Assignment instructions",
          "offlineSubmissionAllowed": true
        }
      ],
      "lastSynced": "2023-12-15T10:40:00Z",
      "offlineExpiresAt": "2023-12-22T10:40:00Z"
    }
  }
}
```

#### Sync Offline Progress

```
POST /mobile/offline/sync
```

Synchronize offline progress with the server.

**Request Body:**
```json
{
  "activities": [
    {
      "type": "content_view",
      "itemId": "item-id",
      "courseId": "course-id",
      "progress": 0.75,
      "timestamp": "2023-12-15T15:30:00Z",
      "duration": 1200,
      "offlineId": "local-offline-id-1"
    },
    {
      "type": "assignment_submission",
      "assignmentId": "assignment-id",
      "courseId": "course-id",
      "content": "Submission content",
      "timestamp": "2023-12-15T16:45:00Z",
      "offlineId": "local-offline-id-2"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "synced": [
      {
        "offlineId": "local-offline-id-1",
        "serverId": "server-activity-id-1",
        "status": "synced"
      },
      {
        "offlineId": "local-offline-id-2",
        "serverId": "server-activity-id-2",
        "status": "synced"
      }
    ],
    "conflicts": [],
    "lastSyncedAt": "2023-12-15T17:00:00Z"
  }
}
```

### Enhanced Device Management

#### Register Multiple Devices

```
POST /mobile/devices
```

Register a new device for the authenticated user.

**Request Body:**
```json
{
  "deviceId": "unique-device-identifier",
  "name": "My iPhone",
  "platform": "ios|android",
  "model": "iPhone 13 Pro|Samsung Galaxy S21",
  "osVersion": "15.0|12.0",
  "pushToken": "firebase-fcm-token",
  "appVersion": "2.5.0"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "deviceId": "device-id",
    "name": "My iPhone",
    "registeredAt": "2023-12-15T10:30:00Z",
    "lastActive": "2023-12-15T10:30:00Z"
  }
}
```

#### List User Devices

```
GET /mobile/devices
```

List all devices registered to the authenticated user.

**Response:**
```json
{
  "success": true,
  "data": {
    "devices": [
      {
        "deviceId": "device-id-1",
        "name": "My iPhone",
        "platform": "ios",
        "model": "iPhone 13 Pro",
        "osVersion": "15.0",
        "appVersion": "2.5.0",
        "registeredAt": "2023-11-01T10:30:00Z",
        "lastActive": "2023-12-15T09:45:00Z",
        "currentDevice": true
      },
      {
        "deviceId": "device-id-2",
        "name": "My iPad",
        "platform": "ios",
        "model": "iPad Pro",
        "osVersion": "15.0",
        "appVersion": "2.5.0",
        "registeredAt": "2023-11-15T14:20:00Z",
        "lastActive": "2023-12-10T18:30:00Z",
        "currentDevice": false
      }
    ]
  }
}
```

#### Update Device Settings

```
PUT /mobile/devices/:deviceId
```

Update settings for a specific device.

**Request Body:**
```json
{
  "name": "My New iPhone Name",
  "pushToken": "updated-firebase-fcm-token",
  "settings": {
    "downloadOverCellular": false,
    "autoPlayVideos": true,
    "cacheSize": "500MB"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "deviceId": "device-id",
    "name": "My New iPhone Name",
    "settings": {
      "downloadOverCellular": false,
      "autoPlayVideos": true,
      "cacheSize": "500MB"
    },
    "updatedAt": "2023-12-15T11:00:00Z"
  }
}
```

#### Remove Device

```
DELETE /mobile/devices/:deviceId
```

Remove a device from the user's account.

**Response:**
```json
{
  "success": true,
  "message": "Device successfully removed"
}
```

## Mobile API Versioning

The mobile API follows semantic versioning. Breaking changes will be introduced in major version updates, while backward-compatible changes will be in minor versions.

## Mobile SDK

For easier integration with the mobile API, use our official mobile SDKs:

- [iOS SDK](https://github.com/AlAhmedElHamed/coursefunnels/tree/master/mobile/ios/sdk)
- [Android SDK](https://github.com/AlAhmedElHamed/coursefunnels/tree/master/mobile/android/sdk)
- [Flutter SDK](https://github.com/AlAhmedElHamed/coursefunnels/tree/master/mobile/flutter/sdk)

## Error Handling

Mobile applications should implement proper error handling for offline scenarios and intermittent connectivity. The API provides detailed error codes and messages to help with troubleshooting.

## Rate Limiting

Mobile API requests are rate-limited to:

- 300 requests per minute for authenticated users
- 60 requests per minute for unauthenticated requests

Rate limit information is included in the response headers as with the standard API.

## Offline Support

The mobile API is designed to support offline functionality. Applications should implement proper caching and synchronization strategies using the provided endpoints.

## Support

For mobile API support, contact mobile-api-support@coursefunnels.com or visit the [Mobile Developer Portal](https://developers.coursefunnels.com/mobile).
