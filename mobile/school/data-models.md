# CourseFunnels School App - Data Models

This document defines the data models used in the School mobile application for course and student management.

## Core Models

### 1. User Models

#### InstructorModel
```dart
class InstructorModel {
  final String id;
  final String email;
  final String firstName;
  final String lastName;
  final String? profileImage;
  final String? bio;
  final List<String> specializations;
  final DateTime createdAt;
  final DateTime updatedAt;
  final bool isActive;
  final SchoolModel? school;
}
```

#### StudentModel
```dart
class StudentModel {
  final String id;
  final String email;
  final String firstName;
  final String lastName;
  final String? profileImage;
  final DateTime dateOfBirth;
  final String? phoneNumber;
  final DateTime enrolledAt;
  final List<CourseEnrollmentModel> enrollments;
  final StudentProgressModel progress;
}
```

### 2. Course Models

#### CourseModel
```dart
class CourseModel {
  final String id;
  final String title;
  final String description;
  final String? thumbnail;
  final String instructorId;
  final InstructorModel? instructor;
  final String categoryId;
  final CourseCategoryModel? category;
  final double price;
  final String currency;
  final CourseDifficultyLevel difficulty;
  final Duration estimatedDuration;
  final List<String> tags;
  final List<CourseLessonModel> lessons;
  final CourseStatusEnum status;
  final DateTime createdAt;
  final DateTime updatedAt;
  final CourseStatsModel stats;
}
```

#### CourseLessonModel
```dart
class CourseLessonModel {
  final String id;
  final String courseId;
  final String title;
  final String? description;
  final int orderIndex;
  final LessonTypeEnum type;
  final String? videoUrl;
  final String? documentUrl;
  final String? content;
  final Duration? duration;
  final bool isPreview;
  final List<LessonResourceModel> resources;
  final List<QuizModel>? quizzes;
}
```

#### CourseEnrollmentModel
```dart
class CourseEnrollmentModel {
  final String id;
  final String studentId;
  final String courseId;
  final CourseModel? course;
  final DateTime enrolledAt;
  final EnrollmentStatusEnum status;
  final double progress; // 0.0 to 1.0
  final DateTime? completedAt;
  final double? finalGrade;
  final List<LessonProgressModel> lessonProgress;
}
```

### 3. School Models

#### SchoolModel
```dart
class SchoolModel {
  final String id;
  final String name;
  final String? description;
  final String? logo;
  final String? website;
  final ContactInfoModel contactInfo;
  final List<InstructorModel> instructors;
  final List<CourseModel> courses;
  final SchoolSettingsModel settings;
  final DateTime createdAt;
  final SchoolStatsModel stats;
}
```

#### SchoolSettingsModel
```dart
class SchoolSettingsModel {
  final String id;
  final String schoolId;
  final bool allowSelfEnrollment;
  final bool requireApproval;
  final String defaultLanguage;
  final String timezone;
  final NotificationSettingsModel notifications;
  final PaymentSettingsModel payment;
}
```

### 4. Progress & Analytics Models

#### StudentProgressModel
```dart
class StudentProgressModel {
  final String studentId;
  final int totalCoursesEnrolled;
  final int coursesCompleted;
  final int coursesInProgress;
  final double averageGrade;
  final Duration totalStudyTime;
  final List<AchievementModel> achievements;
  final DateTime lastActivity;
}
```

#### LessonProgressModel
```dart
class LessonProgressModel {
  final String id;
  final String studentId;
  final String lessonId;
  final double progress; // 0.0 to 1.0
  final Duration timeSpent;
  final DateTime? completedAt;
  final List<QuizAttemptModel>? quizAttempts;
  final DateTime lastAccessed;
}
```

#### CourseStatsModel
```dart
class CourseStatsModel {
  final String courseId;
  final int totalEnrollments;
  final int activeStudents;
  final int completedStudents;
  final double averageRating;
  final int totalReviews;
  final double completionRate;
  final Duration averageCompletionTime;
}
```

### 5. Communication Models

#### MessageModel
```dart
class MessageModel {
  final String id;
  final String senderId;
  final String receiverId;
  final String? courseId;
  final String content;
  final MessageTypeEnum type;
  final List<MessageAttachmentModel>? attachments;
  final DateTime sentAt;
  final DateTime? readAt;
  final bool isRead;
}
```

#### AnnouncementModel
```dart
class AnnouncementModel {
  final String id;
  final String instructorId;
  final String? courseId;
  final String? schoolId;
  final String title;
  final String content;
  final AnnouncementPriorityEnum priority;
  final DateTime createdAt;
  final DateTime? scheduledAt;
  final List<String> targetAudience;
  final bool isPublished;
}
```

### 6. Assessment Models

#### QuizModel
```dart
class QuizModel {
  final String id;
  final String lessonId;
  final String title;
  final String? description;
  final List<QuestionModel> questions;
  final int timeLimit; // in minutes
  final int passingScore;
  final bool allowMultipleAttempts;
  final DateTime createdAt;
}
```

#### QuestionModel
```dart
class QuestionModel {
  final String id;
  final String quizId;
  final String question;
  final QuestionTypeEnum type;
  final List<AnswerOptionModel> options;
  final String correctAnswer;
  final int points;
  final String? explanation;
}
```

#### QuizAttemptModel
```dart
class QuizAttemptModel {
  final String id;
  final String studentId;
  final String quizId;
  final List<StudentAnswerModel> answers;
  final int score;
  final int totalPoints;
  final DateTime startedAt;
  final DateTime? completedAt;
  final Duration timeSpent;
  final bool isPassed;
}
```

## Enums

### Course Related
```dart
enum CourseDifficultyLevel {
  beginner,
  intermediate,
  advanced,
  expert
}

enum CourseStatusEnum {
  draft,
  published,
  archived,
  suspended
}

enum LessonTypeEnum {
  video,
  document,
  quiz,
  assignment,
  live_session
}

enum EnrollmentStatusEnum {
  active,
  completed,
  suspended,
  cancelled
}
```

### Communication Related
```dart
enum MessageTypeEnum {
  text,
  image,
  document,
  video,
  audio
}

enum AnnouncementPriorityEnum {
  low,
  normal,
  high,
  urgent
}
```

### Assessment Related
```dart
enum QuestionTypeEnum {
  multipleChoice,
  trueFalse,
  shortAnswer,
  essay,
  matching
}
```

## API Response Models

### Generic Response
```dart
class ApiResponse<T> {
  final bool success;
  final String? message;
  final T? data;
  final List<String>? errors;
  final PaginationModel? pagination;
}
```

### Pagination
```dart
class PaginationModel {
  final int currentPage;
  final int totalPages;
  final int totalItems;
  final int itemsPerPage;
  final bool hasNext;
  final bool hasPrevious;
}
```

## Model Relationships

### One-to-Many Relationships
- School → Instructors
- School → Courses
- Instructor → Courses
- Course → Lessons
- Course → Enrollments
- Student → Enrollments
- Lesson → Progress Records

### Many-to-Many Relationships
- Students ↔ Courses (through Enrollments)
- Courses ↔ Categories (through Tags)

## Data Validation Rules

### Course Model
- Title: Required, 3-100 characters
- Description: Required, 10-1000 characters
- Price: Must be >= 0
- Duration: Must be > 0

### Student Model
- Email: Required, valid email format
- Names: Required, 2-50 characters each
- Date of Birth: Must be in the past

### Lesson Model
- Title: Required, 3-100 characters
- Order Index: Must be unique within course
- Duration: Required for video lessons

## Serialization

All models implement:
- `toJson()` method for API requests
- `fromJson()` factory constructor for API responses
- `copyWith()` method for immutable updates
- `toString()` method for debugging
- `operator ==` and `hashCode` for equality comparison

## Local Storage

Models cached locally:
- User profile and preferences
- Enrolled courses and progress
- Downloaded lesson content
- Recent announcements and messages

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Status**: Defined - Ready for Implementation