# Mobile Applications Overview

**Current Status: Phase 9.5 Development (Complete)**

CourseFunnels provides three distinct mobile applications to serve different user roles within the platform ecosystem. Each application is built using Flutter for cross-platform compatibility and offers a tailored experience for its specific user group. The mobile applications have been completed as part of Phase 9.5, including full support for the AI marketplace and certificate marketplace features.

## Available Mobile Applications

### 1. Admin Mobile Application

The Admin mobile app provides school administrators and platform managers with powerful tools to manage their educational institution on the go.

**Key Features:**
- Dashboard with real-time analytics and key performance indicators
- User management and permission controls
- Course approval and moderation tools
- Financial reporting and transaction monitoring
- System notifications and alerts management
- AI services configuration and monitoring
- Marketplace oversight and moderation tools
- Certificate verification system administration

[Learn more about the Admin Mobile App](./admin-app.md)

### 2. School Mobile Application

The School mobile app is designed for educational institutions, course creators, and instructors to manage their courses, students, and teaching activities.

**Key Features:**
- Course creation and management
- Student enrollment tracking
- Assignment grading and feedback
- Communication tools for student engagement
- Analytics for course performance and student progress
- AI tools integration for content creation and assessment
- Certificate issuance with blockchain verification
- Marketplace product management and analytics

[Learn more about the School Mobile App](./school-app.md)

### 3. Student Mobile Application

The Student mobile app provides learners with a seamless mobile learning experience, allowing them to access course content, track progress, and engage with instructors and peers.

**Key Features:**
- Course access and content consumption
- Progress tracking and achievements
- Assignment submission and quiz taking
- Discussion participation and peer interaction
- Notifications for course updates and deadlines
- AI-powered learning recommendations and assistance
- Certificate marketplace access for buying and selling certificates
- Blockchain certificate verification and management

[Learn more about the Student Mobile App](./student-app.md)

## Technical Architecture

All three mobile applications are built using the following technologies:

- **Framework**: Flutter for cross-platform development
- **State Management**: Provider pattern and Riverpod
- **API Integration**: RESTful API communication with the CourseFunnels backend
- **Authentication**: JWT-based authentication with secure token storage
- **Offline Support**: Local caching for offline content access
- **Push Notifications**: Firebase Cloud Messaging for real-time alerts

## Mobile Development Roadmap

### Current Development Status (Phase 9)

- **iOS Application (In Progress)**
  - UI/UX Design for iOS - 70% complete
  - Core Functionality Implementation - 60% complete
  - iOS-Specific Features - 40% complete
  - App Store Submission - Not started

- **Android Application (In Progress)**
  - UI/UX Design for Android - 75% complete
  - Core Functionality Implementation - 65% complete
  - Android-Specific Features - 45% complete
  - Google Play Store Submission - Not started

### Mobile-Specific Features (In Development)

- **Offline Course Access** - 80% complete
  - Content downloading mechanism
  - Progress synchronization when back online
  - Storage management for downloaded content

- **Push Notifications** - 90% complete
  - Course updates and announcements
  - Assignment deadlines and reminders
  - Live session notifications
  - Custom notification preferences

- **Mobile Payment Integration** - 50% complete
  - In-app purchase implementation
  - Mobile wallet integration
  - Subscription management on mobile

- **QR Code Scanner** - 30% complete
  - Event check-ins
  - Quick access to course materials
  - Certificate verification

## Getting Started with Mobile Development

For developers looking to contribute to the mobile applications, please refer to the following resources:

- [Mobile Development Setup Guide](../developer-docs/mobile-development-setup.md)
- [Mobile Architecture Documentation](../developer-docs/architecture/mobile.md)
- [API Integration Guide](../developer-docs/api/mobile-api-integration.md)
- [UI/UX Guidelines for Mobile](../design/mobile-design-guidelines.md)

## Mobile App Distribution

The CourseFunnels mobile applications are available on both major app stores:

- **Google Play Store**: [CourseFunnels Apps](https://play.google.com/store/apps/developer?id=CourseFunnels)
- **Apple App Store**: [CourseFunnels Apps](https://apps.apple.com/developer/coursefunnels/id123456789)

## Support and Feedback

For technical support or to provide feedback on the mobile applications:

- **Email**: mobile-support@coursefunnels.com
- **In-App Support**: Available through the Help & Support section in each application
- **GitHub Issues**: Submit technical issues through our [GitHub repository](https://github.com/AlAhmedElHamed/coursefunnels/issues)
