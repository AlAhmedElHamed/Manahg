# CourseFunnels Database Schema

This document outlines the database schema for the CourseFunnels platform. We use MongoDB as our primary database, which provides a flexible schema design suitable for our evolving application requirements.

## Database Overview

The CourseFunnels database is organized into several collections, each serving a specific domain within the application:

1. Users and Authentication
2. Courses and Learning Content
3. Sales Funnels
4. Payment and Subscriptions
5. Analytics and Tracking
6. Media and Files
7. Communications
8. System Configuration

## Schema Diagrams

### User Domain

```
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│     users     │       │     roles     │       │  permissions  │
├───────────────┤       ├───────────────┤       ├───────────────┤
│ _id           │       │ _id           │       │ _id           │
│ name          │       │ name          │       │ name          │
│ email         │       │ description   │       │ description   │
│ passwordHash  │       │ permissions   │───────│ resource      │
│ avatar        │       │ createdAt     │       │ action        │
│ role          │───────│ updatedAt     │       │ conditions    │
│ isVerified    │       └───────────────┘       │ createdAt     │
│ verifyToken   │                               │ updatedAt     │
│ resetToken    │                               └───────────────┘
│ lastLogin     │
│ preferences   │
│ createdAt     │
│ updatedAt     │
└───────────────┘
        │
        │
        ▼
┌───────────────┐       ┌───────────────┐
│   profiles    │       │     teams     │
├───────────────┤       ├───────────────┤
│ _id           │       │ _id           │
│ userId        │       │ name          │
│ bio           │       │ description   │
│ socialLinks   │       │ members       │
│ phone         │       │ owner         │
│ address       │       │ createdAt     │
│ timezone      │       │ updatedAt     │
│ language      │       └───────────────┘
│ createdAt     │               ▲
│ updatedAt     │               │
└───────────────┘               │
                                │
                     ┌───────────────┐
                     │ team_members  │
                     ├───────────────┤
                     │ _id           │
                     │ teamId        │
                     │ userId        │
                     │ role          │
                     │ permissions   │
                     │ joinedAt      │
                     │ createdAt     │
                     │ updatedAt     │
                     └───────────────┘
```

### Course Domain

```
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│    courses    │       │    modules    │       │    lessons    │
├───────────────┤       ├───────────────┤       ├───────────────┤
│ _id           │       │ _id           │       │ _id           │
│ title         │       │ courseId      │───────│ moduleId      │
│ slug          │       │ title         │       │ title         │
│ description   │       │ description   │       │ description   │
│ shortDesc     │       │ order         │       │ content       │
│ price         │       │ isPublished   │       │ type          │
│ salePrice     │       │ duration      │       │ duration      │
│ currency      │       │ createdAt     │       │ order         │
│ thumbnail     │       │ updatedAt     │       │ isPublished   │
│ previewVideo  │       └───────────────┘       │ isPreview     │
│ instructorId  │                               │ videoUrl      │
│ isPublished   │                               │ attachments   │
│ enrollments   │                               │ createdAt     │
│ categories    │                               │ updatedAt     │
│ tags          │                               └───────────────┘
│ requirements  │                                       │
│ outcomes      │                                       │
│ dripSettings  │                                       │
│ createdAt     │                                       │
│ updatedAt     │                                       ▼
└───────────────┘                               ┌───────────────┐
        │                                       │    quizzes    │
        │                                       ├───────────────┤
        ▼                                       │ _id           │
┌───────────────┐       ┌───────────────┐       │ lessonId      │
│  enrollments  │       │    reviews    │       │ title         │
├───────────────┤       ├───────────────┤       │ description   │
│ _id           │       │ _id           │       │ timeLimit     │
│ courseId      │       │ courseId      │       │ passingScore  │
│ userId        │       │ userId        │       │ attempts      │
│ purchaseId    │       │ rating        │       │ shuffleQuest  │
│ enrolledAt    │       │ review        │       │ showAnswers   │
│ completedAt   │       │ isVerified    │       │ createdAt     │
│ progress      │       │ createdAt     │       │ updatedAt     │
│ certificate   │       │ updatedAt     │       └───────────────┘
│ lastAccessed  │       └───────────────┘               │
│ createdAt     │                                       │
│ updatedAt     │                                       ▼
└───────────────┘                               ┌───────────────┐
                                               │   questions   │
                                               ├───────────────┤
                                               │ _id           │
                                               │ quizId        │
                                               │ type          │
                                               │ text          │
                                               │ options       │
                                               │ correctAnswer │
                                               │ points        │
                                               │ explanation   │
                                               │ order         │
                                               │ createdAt     │
                                               │ updatedAt     │
                                               └───────────────┘
```

### Funnel Domain

```
┌───────────────┐       ┌───────────────┐
│    funnels    │       │ funnel_steps  │
├───────────────┤       ├───────────────┤
│ _id           │       │ _id           │
│ name          │       │ funnelId      │
│ description   │───────│ name          │
│ userId        │       │ type          │
│ status        │       │ order         │
│ createdAt     │       │ pageId        │
│ updatedAt     │       │ emailId       │
└───────────────┘       │ delay         │
                        │ conditions    │
                        │ createdAt     │
                        │ updatedAt     │
                        └───────────────┘
                                │
                                │
            ┌──────────────────┴──────────────────┐
            │                                     │
            ▼                                     ▼
┌───────────────┐                       ┌───────────────┐
│   pages       │                       │ funnel_emails │
├───────────────┤                       ├───────────────┤
│ _id           │                       │ _id           │
│ title         │                       │ subject       │
│ slug          │                       │ body          │
│ content       │                       │ template      │
│ metaTitle     │                       │ variables     │
│ metaDesc      │                       │ createdAt     │
│ templateId    │                       │ updatedAt     │
│ createdAt     │                       └───────────────┘
│ updatedAt     │
└───────────────┘
```

### Payment Domain

```
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│ subscriptions │       │    orders     │       │  order_items  │
├───────────────┤       ├───────────────┤       ├───────────────┤
│ _id           │       │ _id           │       │ _id           │
│ userId        │       │ userId        │───────│ orderId       │
│ planId        │───────│ total         │       │ productType   │
│ status        │       │ currency      │       │ productId     │
│ currentPeriod │       │ status        │       │ name          │
│ startDate     │       │ paymentMethod │       │ price         │
│ endDate       │       │ paymentId     │       │ quantity      │
│ cancelAt      │       │ couponCode    │       │ createdAt     │
│ cancelReason  │       │ ipAddress     │       │ updatedAt     │
│ paymentMethod │       │ userAgent     │       └───────────────┘
│ createdAt     │       │ createdAt     │
│ updatedAt     │       │ updatedAt     │
└───────────────┘       └───────────────┘
        │                       │
        ▼                       ▼
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│  plans        │       │ transactions  │       │   invoices    │
├───────────────┤       ├───────────────┤       ├───────────────┤
│ _id           │       │ _id           │       │ _id           │
│ name          │       │ orderId       │       │ userId        │
│ description   │       │ subscriptionId│       │ orderId       │
│ price         │       │ amount        │       │ subscriptionId│
│ currency      │       │ currency      │       │ amount        │
│ interval      │       │ paymentMethod │       │ currency      │
│ intervalCount │       │ status        │       │ status        │
│ trialDays     │       │ gatewayId     │       │ dueDate       │
│ features      │       │ gatewayData   │       │ paidDate      │
│ isActive      │       │ createdAt     │       │ createdAt     │
│ createdAt     │       │ updatedAt     │       │ updatedAt     │
│ updatedAt     │       └───────────────┘       └───────────────┘
└───────────────┘
```

### Analytics Domain

```
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│   page_views  │       │   user_events │       │ funnel_tracks │
├───────────────┤       ├───────────────┤       ├───────────────┤
│ _id           │       │ _id           │       │ _id           │
│ userId        │       │ userId        │       │ userId        │
│ sessionId     │       │ event         │       │ funnelId      │
│ pageUrl       │       │ category      │       │ stepId        │
│ referrer      │       │ properties    │       │ enteredAt     │
│ userAgent     │       │ timestamp     │       │ completedAt   │
│ ipAddress     │       │ createdAt     │       │ exitedAt      │
│ timestamp     │       └───────────────┘       │ nextStepId    │
│ createdAt     │                               │ createdAt     │
└───────────────┘                               └───────────────┘
```

### Media Domain

```
┌───────────────┐       ┌───────────────┐
│    media      │       │ media_folders │
├───────────────┤       ├───────────────┤
│ _id           │       │ _id           │
│ name          │       │ name          │
│ description   │       │ description   │
│ type          │       │ parentId      │
│ mimeType      │       │ userId        │
│ size          │       │ createdAt     │
│ url           │       │ updatedAt     │
│ thumbnailUrl  │       └───────────────┘
│ folderId      │
│ userId        │
│ metadata      │
│ createdAt     │
│ updatedAt     │
└───────────────┘
```

### Communication Domain

```
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│   templates   │       │ email_logs    │       │ notifications │
├───────────────┤       ├───────────────┤       ├───────────────┤
│ _id           │       │ _id           │       │ _id           │
│ name          │       │ templateId    │       │ userId        │
│ description   │       │ to            │       │ type          │
│ type          │       │ from          │       │ title         │
│ subject       │       │ subject       │       │ message       │
│ content       │       │ body          │       │ isRead        │
│ variables     │       │ status        │       │ data          │
│ createdAt     │       │ error         │       │ createdAt     │
│ updatedAt     │       │ sentAt        │       │ updatedAt     │
└───────────────┘       │ createdAt     │       └───────────────┘
                        └───────────────┘
```

## Collection Details

### Users Collection

Stores user account information.

| Field         | Type      | Description                                   |
|---------------|-----------|-----------------------------------------------|
| _id           | ObjectId  | Unique identifier                             |
| name          | String    | User's full name                              |
| email         | String    | User's email address (unique)                 |
| passwordHash  | String    | Hashed password                               |
| avatar        | String    | URL to user's avatar image                    |
| role          | String    | User role (admin, instructor, student)        |
| isVerified    | Boolean   | Whether email has been verified               |
| verifyToken   | String    | Token for email verification                  |
| resetToken    | String    | Token for password reset                      |
| lastLogin     | Date      | Timestamp of last login                       |
| preferences   | Object    | User preferences (theme, language, etc.)      |
| createdAt     | Date      | Account creation timestamp                    |
| updatedAt     | Date      | Account update timestamp                      |

### Courses Collection

Stores course information.

| Field         | Type      | Description                                   |
|---------------|-----------|-----------------------------------------------|
| _id           | ObjectId  | Unique identifier                             |
| title         | String    | Course title                                  |
| slug          | String    | URL-friendly course name                      |
| description   | String    | Full course description                       |
| shortDesc     | String    | Short course description                      |
| price         | Number    | Regular price                                 |
| salePrice     | Number    | Discounted price (if applicable)              |
| currency      | String    | Currency code (USD, EUR, etc.)                |
| thumbnail     | String    | URL to course thumbnail                       |
| previewVideo  | String    | URL to preview video                          |
| instructorId  | ObjectId  | Reference to instructor user                  |
| isPublished   | Boolean   | Whether course is published                   |
| enrollments   | Number    | Number of enrollments                         |
| categories    | Array     | Course categories                             |
| tags          | Array     | Course tags                                   |
| requirements  | Array     | Course prerequisites                          |
| outcomes      | Array     | Learning outcomes                             |
| dripSettings  | Object    | Content drip release settings                 |
| createdAt     | Date      | Creation timestamp                            |
| updatedAt     | Date      | Update timestamp                              |

### Modules Collection

Stores course modules.

| Field         | Type      | Description                                   |
|---------------|-----------|-----------------------------------------------|
| _id           | ObjectId  | Unique identifier                             |
| courseId      | ObjectId  | Reference to parent course                    |
| title         | String    | Module title                                  |
| description   | String    | Module description                            |
| order         | Number    | Display order in course                       |
| isPublished   | Boolean   | Whether module is published                   |
| duration      | Number    | Duration in minutes                           |
| createdAt     | Date      | Creation timestamp                            |
| updatedAt     | Date      | Update timestamp                              |

### Lessons Collection

Stores course lessons.

| Field         | Type      | Description                                   |
|---------------|-----------|-----------------------------------------------|
| _id           | ObjectId  | Unique identifier                             |
| moduleId      | ObjectId  | Reference to parent module                    |
| title         | String    | Lesson title                                  |
| description   | String    | Lesson description                            |
| content       | String    | Lesson content (HTML/markdown)                |
| type          | String    | Content type (video, text, quiz)              |
| duration      | Number    | Duration in minutes                           |
| order         | Number    | Display order in module                       |
| isPublished   | Boolean   | Whether lesson is published                   |
| isPreview     | Boolean   | Whether lesson is free preview                |
| videoUrl      | String    | URL to video (if type is video)               |
| attachments   | Array     | Additional file attachments                   |
| createdAt     | Date      | Creation timestamp                            |
| updatedAt     | Date      | Update timestamp                              |

### Funnels Collection

Stores sales funnel configurations.

| Field         | Type      | Description                                   |
|---------------|-----------|-----------------------------------------------|
| _id           | ObjectId  | Unique identifier                             |
| name          | String    | Funnel name                                   |
| description   | String    | Funnel description                            |
| userId        | ObjectId  | Owner of the funnel                           |
| status        | String    | Status (draft, active, paused, archived)      |
| createdAt     | Date      | Creation timestamp                            |
| updatedAt     | Date      | Update timestamp                              |

### Funnel Steps Collection

Stores steps within a sales funnel.

| Field         | Type      | Description                                   |
|---------------|-----------|-----------------------------------------------|
| _id           | ObjectId  | Unique identifier                             |
| funnelId      | ObjectId  | Reference to parent funnel                    |
| name          | String    | Step name                                     |
| type          | String    | Step type (page, email, delay, condition)     |
| order         | Number    | Display/execution order                       |
| pageId        | ObjectId  | Reference to page (if type is page)           |
| emailId       | ObjectId  | Reference to email (if type is email)         |
| delay         | Number    | Delay in seconds (if type is delay)           |
| conditions    | Array     | Conditions for conditional steps              |
| createdAt     | Date      | Creation timestamp                            |
| updatedAt     | Date      | Update timestamp                              |

### Subscriptions Collection

Stores user subscription information.

| Field         | Type      | Description                                   |
|---------------|-----------|-----------------------------------------------|
| _id           | ObjectId  | Unique identifier                             |
| userId        | ObjectId  | Reference to user                             |
| planId        | ObjectId  | Reference to subscription plan                |
| status        | String    | Status (active, past_due, canceled, etc.)     |
| currentPeriod | Object    | Current billing period start/end              |
| startDate     | Date      | Subscription start date                       |
| endDate       | Date      | Subscription end date                         |
| cancelAt      | Date      | Future cancellation date (if any)             |
| cancelReason  | String    | Reason for cancellation                       |
| paymentMethod | String    | Payment method identifier                     |
| createdAt     | Date      | Creation timestamp                            |
| updatedAt     | Date      | Update timestamp                              |

## Indexes

For optimal performance, the following indexes are defined:

### Users Collection
```js
db.users.createIndex({ "email": 1 }, { unique: true })
db.users.createIndex({ "role": 1 })
db.users.createIndex({ "isVerified": 1 })
```

### Courses Collection
```js
db.courses.createIndex({ "slug": 1 }, { unique: true })
db.courses.createIndex({ "instructorId": 1 })
db.courses.createIndex({ "isPublished": 1 })
db.courses.createIndex({ "categories": 1 })
db.courses.createIndex({ "tags": 1 })
db.courses.createIndex({ "title": "text", "description": "text" })
```

### Modules Collection
```js
db.modules.createIndex({ "courseId": 1, "order": 1 })
```

### Lessons Collection
```js
db.lessons.createIndex({ "moduleId": 1, "order": 1 })
```

### Funnels Collection
```js
db.funnels.createIndex({ "userId": 1 })
db.funnels.createIndex({ "status": 1 })
```

### Enrollments Collection
```js
db.enrollments.createIndex({ "userId": 1, "courseId": 1 }, { unique: true })
db.enrollments.createIndex({ "courseId": 1 })
```

### Orders Collection
```js
db.orders.createIndex({ "userId": 1 })
db.orders.createIndex({ "status": 1 })
db.orders.createIndex({ "createdAt": 1 })
```

### Subscriptions Collection
```js
db.subscriptions.createIndex({ "userId": 1 })
db.subscriptions.createIndex({ "status": 1 })
db.subscriptions.createIndex({ "planId": 1 })
```

## Data Relationships

The database schema uses both embedded documents and references depending on the use case:

1. **Embedded Documents**: Used for small, rarely changing data that is always loaded with the parent document.
   - Example: User preferences embedded in the user document

2. **References**: Used for larger related data or when data is accessed independently.
   - Example: Courses reference their instructor by userId

## Validation Rules

MongoDB schema validation is used to enforce data integrity:

```js
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "email", "passwordHash", "role"],
      properties: {
        name: {
          bsonType: "string",
          description: "must be a string and is required"
        },
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
          description: "must be a valid email address and is required"
        },
        // Additional validation rules...
      }
    }
  }
})
```

Similar validation rules are defined for other collections.

## Data Migration Strategy

As the schema evolves, migrations are handled through:

1. **Version tracking**: Each document includes a schemaVersion field
2. **Migration scripts**: Located in the `/scripts/migrations` directory
3. **Backward compatibility**: Maintaining support for older schema versions during transition periods

## Backup and Recovery

Database backup strategy:

1. **Daily full backups**: Stored in encrypted form
2. **Continuous oplog backups**: For point-in-time recovery
3. **Retention policy**: 30 days for daily backups, 7 days for oplog

## Performance Considerations

1. **Limiting document size**: Keeping documents under 16MB limit
2. **Strategic indexing**: Based on query patterns
3. **Data denormalization**: For frequently accessed data
4. **Sharding preparation**: Schema designed with future sharding in mind

## Appendix: Example Documents

### Example User Document
```json
{
  "_id": ObjectId("60d21b4667d0d8992e610c85"),
  "name": "John Doe",
  "email": "john@example.com",
  "passwordHash": "$2a$10$X7szK.PB4E3fhpq3Xk5K5uLQVlvK6Iewkd9y5cYKBVHLHA/WmOSLG",
  "avatar": "https://example.com/avatars/johndoe.jpg",
  "role": "instructor",
  "isVerified": true,
  "lastLogin": ISODate("2023-05-20T14:30:45.123Z"),
  "preferences": {
    "theme": "dark",
    "language": "en",
    "emailNotifications": true
  },
  "createdAt": ISODate("2023-01-15T09:22:10.001Z"),
  "updatedAt": ISODate("2023-05-20T14:30:45.123Z")
}
```

### Example Course Document
```json
{
  "_id": ObjectId("60d21b4667d0d8992e610c90"),
  "title": "Complete JavaScript Course",
  "slug": "complete-javascript-course",
  "description": "Learn JavaScript from scratch to advanced concepts...",
  "shortDesc": "Master JavaScript with this comprehensive course",
  "price": 99.99,
  "salePrice": 49.99,
  "currency": "USD",
  "thumbnail": "https://example.com/images/js-course-thumb.jpg",
  "previewVideo": "https://example.com/videos/js-course-preview.mp4",
  "instructorId": ObjectId("60d21b4667d0d8992e610c85"),
  "isPublished": true,
  "enrollments": 1250,
  "categories": ["programming", "web-development"],
  "tags": ["javascript", "es6", "frontend"],
  "requirements": ["Basic HTML and CSS knowledge", "Computer with internet access"],
  "outcomes": ["Build real-world JavaScript applications", "Understand advanced JS concepts"],
  "dripSettings": {
    "enabled": true,
    "releaseInterval": "weekly",
    "initialRelease": 2
  },
  "createdAt": ISODate("2023-02-10T11:15:30.120Z"),
  "updatedAt": ISODate("2023-05-15T08:22:45.300Z")
}
```
