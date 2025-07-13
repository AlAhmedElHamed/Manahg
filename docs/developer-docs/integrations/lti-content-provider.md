# LTI Content Provider Framework

## Overview

The LTI Content Provider Framework enables course creators to easily create, manage, and share content via Learning Tools Interoperability (LTI) with external Learning Management Systems (LMS). This framework extends CourseFunnels' LTI capabilities by allowing content to be shared through LTI deep linking, providing a seamless integration experience for users of external LMS platforms.

## Key Components

### Data Models

#### LTI Content Item

The `LtiContentItem` model represents individual content items that can be shared via LTI deep linking:

```javascript
const ltiContentItemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['link', 'file', 'html', 'image', 'ltiResourceLink'],
    required: true
  },
  url: {
    type: String,
    required: function() {
      return ['link', 'file', 'image', 'ltiResourceLink'].includes(this.type);
    }
  },
  htmlContent: {
    type: String,
    required: function() {
      return this.type === 'html';
    }
  },
  mediaType: String,
  width: Number,
  height: Number,
  thumbnail: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  usageStats: {
    timesShared: {
      type: Number,
      default: 0
    },
    lastShared: Date
  },
  metadata: {
    type: Map,
    of: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});
```

#### LTI Content Collection

The `LtiContentCollection` model represents collections of content items that can be shared together:

```javascript
const ltiContentCollectionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  items: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LtiContentItem'
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  usageStats: {
    timesShared: {
      type: Number,
      default: 0
    },
    lastShared: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});
```

## API Endpoints

### Content Item Management

#### Create Content Item

```
POST /api/lti/content-items
```

Creates a new LTI content item.

**Request Body:**
```json
{
  "title": "Introduction to Biology",
  "description": "An introductory video about biology concepts",
  "type": "ltiResourceLink",
  "url": "https://coursefunnels.com/courses/biology/intro",
  "thumbnail": "https://coursefunnels.com/thumbnails/biology-intro.jpg",
  "courseId": "course-id",
  "metadata": {
    "difficulty": "beginner",
    "duration": "10:30"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "content-item-id",
    "title": "Introduction to Biology",
    "description": "An introductory video about biology concepts",
    "type": "ltiResourceLink",
    "url": "https://coursefunnels.com/courses/biology/intro",
    "thumbnail": "https://coursefunnels.com/thumbnails/biology-intro.jpg",
    "courseId": "course-id",
    "createdBy": "user-id",
    "schoolId": "school-id",
    "usageStats": {
      "timesShared": 0
    },
    "metadata": {
      "difficulty": "beginner",
      "duration": "10:30"
    },
    "createdAt": "2023-12-15T10:30:00Z",
    "updatedAt": "2023-12-15T10:30:00Z"
  }
}
```

#### Get Content Items

```
GET /api/lti/content-items
```

Retrieves a list of LTI content items.

**Query Parameters:**
- `courseId` (optional): Filter by course ID
- `type` (optional): Filter by content type
- `limit` (optional): Number of items to return (default: 20)
- `offset` (optional): Pagination offset (default: 0)

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "content-item-id-1",
        "title": "Introduction to Biology",
        "description": "An introductory video about biology concepts",
        "type": "ltiResourceLink",
        "url": "https://coursefunnels.com/courses/biology/intro",
        "thumbnail": "https://coursefunnels.com/thumbnails/biology-intro.jpg",
        "courseId": "course-id",
        "usageStats": {
          "timesShared": 5,
          "lastShared": "2023-12-10T15:45:00Z"
        }
      }
    ],
    "total": 42
  }
}
```

#### Update Content Item

```
PUT /api/lti/content-items/:itemId
```

Updates an existing LTI content item.

**Request Body:**
```json
{
  "title": "Updated Biology Introduction",
  "description": "An updated introductory video about biology concepts",
  "thumbnail": "https://coursefunnels.com/thumbnails/biology-intro-updated.jpg"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "content-item-id",
    "title": "Updated Biology Introduction",
    "description": "An updated introductory video about biology concepts",
    "type": "ltiResourceLink",
    "url": "https://coursefunnels.com/courses/biology/intro",
    "thumbnail": "https://coursefunnels.com/thumbnails/biology-intro-updated.jpg",
    "updatedAt": "2023-12-15T11:30:00Z"
  }
}
```

#### Delete Content Item

```
DELETE /api/lti/content-items/:itemId
```

Deletes an LTI content item.

**Response:**
```json
{
  "success": true,
  "message": "Content item successfully deleted"
}
```

### Collection Management

#### Create Collection

```
POST /api/lti/collections
```

Creates a new LTI content collection.

**Request Body:**
```json
{
  "name": "Biology Basics",
  "description": "A collection of introductory biology resources",
  "items": ["content-item-id-1", "content-item-id-2"],
  "courseId": "course-id"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "collection-id",
    "name": "Biology Basics",
    "description": "A collection of introductory biology resources",
    "items": [
      {
        "id": "content-item-id-1",
        "title": "Introduction to Biology"
      },
      {
        "id": "content-item-id-2",
        "title": "Cell Structure"
      }
    ],
    "courseId": "course-id",
    "createdBy": "user-id",
    "schoolId": "school-id",
    "usageStats": {
      "timesShared": 0
    },
    "createdAt": "2023-12-15T12:30:00Z",
    "updatedAt": "2023-12-15T12:30:00Z"
  }
}
```

#### Get Collections

```
GET /api/lti/collections
```

Retrieves a list of LTI content collections.

**Query Parameters:**
- `courseId` (optional): Filter by course ID
- `limit` (optional): Number of items to return (default: 20)
- `offset` (optional): Pagination offset (default: 0)

**Response:**
```json
{
  "success": true,
  "data": {
    "collections": [
      {
        "id": "collection-id-1",
        "name": "Biology Basics",
        "description": "A collection of introductory biology resources",
        "itemCount": 5,
        "courseId": "course-id",
        "usageStats": {
          "timesShared": 3,
          "lastShared": "2023-12-12T09:20:00Z"
        }
      }
    ],
    "total": 12
  }
}
```

#### Update Collection

```
PUT /api/lti/collections/:collectionId
```

Updates an existing LTI content collection.

**Request Body:**
```json
{
  "name": "Updated Biology Basics",
  "description": "An updated collection of introductory biology resources",
  "items": ["content-item-id-1", "content-item-id-2", "content-item-id-3"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "collection-id",
    "name": "Updated Biology Basics",
    "description": "An updated collection of introductory biology resources",
    "items": [
      {
        "id": "content-item-id-1",
        "title": "Introduction to Biology"
      },
      {
        "id": "content-item-id-2",
        "title": "Cell Structure"
      },
      {
        "id": "content-item-id-3",
        "title": "DNA and RNA"
      }
    ],
    "updatedAt": "2023-12-15T13:30:00Z"
  }
}
```

#### Delete Collection

```
DELETE /api/lti/collections/:collectionId
```

Deletes an LTI content collection.

**Response:**
```json
{
  "success": true,
  "message": "Collection successfully deleted"
}
```

### Deep Linking

#### Generate Deep Linking Content

```
POST /api/lti/deep-linking/content
```

Generates LTI deep linking content for sharing with an LMS.

**Request Body:**
```json
{
  "items": ["content-item-id-1", "content-item-id-2"],
  "deploymentId": "lti-deployment-id",
  "returnUrl": "https://lms.example.com/deep-linking-return"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "form": {
      "action": "https://lms.example.com/deep-linking-return",
      "method": "POST",
      "fields": {
        "JWT": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
        "other_fields": "..."
      }
    }
  }
}
```

## Integration with LTI Provider

The LTI Content Provider Framework integrates seamlessly with the existing LTI Provider implementation:

1. **LTI Deep Linking Flow**:
   - When an LMS initiates a deep linking request, the LTI provider handles authentication and validation
   - The content selection interface is presented to the user
   - Selected content items or collections are converted to LTI Content Item format
   - A signed JWT containing the content items is returned to the LMS

2. **Content Launch**:
   - When content is launched from an LMS, the LTI provider handles the launch request
   - The appropriate content is displayed based on the resource link ID
   - Usage statistics are updated to track content usage

## Security Considerations

The LTI Content Provider Framework implements several security measures:

1. **Authentication**: All API endpoints require proper authentication
2. **Authorization**: Content items and collections are scoped to schools and users
3. **Input Validation**: All input is validated to prevent injection attacks
4. **JWT Security**: Deep linking responses use signed JWTs with appropriate expiration times
5. **CORS Protection**: API endpoints implement proper CORS headers

## Best Practices

### For Content Creation

1. **Provide Clear Titles and Descriptions**:
   - Use descriptive titles that clearly indicate content purpose
   - Write concise but informative descriptions

2. **Use Appropriate Content Types**:
   - Choose the correct content type (link, file, html, image, ltiResourceLink)
   - Provide all required fields for each content type

3. **Optimize Media**:
   - Use thumbnails to provide visual previews
   - Specify dimensions for embedded content when applicable

4. **Organize with Collections**:
   - Group related content items into collections
   - Use meaningful collection names and descriptions

### For LMS Integration

1. **Test Before Deployment**:
   - Test content items in target LMS platforms
   - Verify that content displays and functions correctly

2. **Monitor Usage**:
   - Review usage statistics to identify popular content
   - Update or remove content that is rarely used

3. **Provide Support Information**:
   - Include contact information for support in content descriptions
   - Document any special requirements for content usage

## Future Enhancements

Planned enhancements for the LTI Content Provider Framework include:

1. **Advanced Content Types**:
   - Interactive simulations
   - Assessments with grade passback
   - Collaborative activities

2. **Enhanced Analytics**:
   - Detailed usage tracking
   - Student engagement metrics
   - Performance analytics

3. **Content Versioning**:
   - Track content revisions
   - Manage content lifecycle
   - Scheduled publishing and expiration

4. **Improved Discovery**:
   - Content tagging and categorization
   - Search functionality
   - Recommendation engine
