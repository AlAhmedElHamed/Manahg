# Admin Mobile App - Project Structure

## Overview
This document outlines the internal project structure for the CourseFunnels Admin Mobile App, built with Flutter following MVVM architecture pattern.

## Directory Structure

```
mobile/admin/
├── .github/
│   └── workflows/
│       └── flutter.yml              # CI/CD pipeline configuration
├── .vscode/
│   └── launch.json                  # VS Code launch configurations
├── android/                         # Android-specific files
├── ios/                            # iOS-specific files
├── linux/                          # Linux-specific files
├── macos/                          # macOS-specific files
├── web/                            # Web-specific files
├── windows/                        # Windows-specific files
├── assets/
│   ├── fonts/                      # Custom fonts
│   ├── icons/                      # App icons and graphics
│   └── images/                     # Images and illustrations
├── lib/
│   ├── config/
│   │   └── environment.dart        # Environment configuration
│   ├── main.dart                   # Main app entry point
│   ├── main_development.dart       # Development environment entry
│   ├── main_staging.dart          # Staging environment entry
│   └── main_production.dart       # Production environment entry
├── test/                           # Unit and widget tests
├── Makefile                        # Build and development commands
├── pubspec.yaml                    # Dependencies and project metadata
├── README.md                       # Project overview and setup
├── project-structure.md           # This file
├── data-models.md                  # Data models documentation
└── ui-ux-guidelines.md            # UI/UX design guidelines
```

## Architecture Pattern: MVVM (Model-View-ViewModel)

### Planned Structure (to be implemented):

```
lib/
├── config/
│   ├── environment.dart            # ✅ Environment configurations
│   ├── app_config.dart             # App-wide configurations
│   └── constants.dart              # App constants
├── core/
│   ├── errors/                     # Error handling
│   ├── network/                    # Network layer
│   ├── utils/                      # Utility functions
│   └── extensions/                 # Dart extensions
├── data/
│   ├── datasources/               # Remote and local data sources
│   ├── models/                    # Data models
│   ├── repositories/              # Repository implementations
│   └── services/                  # API services
├── domain/
│   ├── entities/                  # Business entities
│   ├── repositories/              # Repository interfaces
│   └── usecases/                  # Business logic use cases
├── presentation/
│   ├── pages/                     # UI screens/pages
│   ├── widgets/                   # Reusable UI components
│   ├── providers/                 # State management (Provider)
│   └── themes/                    # App themes and styling
├── main.dart                      # ✅ Main app entry point
├── main_development.dart          # ✅ Development environment
├── main_staging.dart             # ✅ Staging environment
└── main_production.dart          # ✅ Production environment
```

## Key Features Implementation Plan

### 1. Project Setup ✅
- [x] Flutter project initialization
- [x] CI/CD pipeline (GitHub Actions)
- [x] Environment configuration (dev/staging/prod)
- [x] Dependencies setup
- [x] Asset directories structure

### 2. Authentication ✅
- [x] Login screen UI
- [x] JWT authentication integration
- [x] Secure token storage
- [x] Session management
- [x] Logout functionality

### 3. User Management ✅
- [x] User list with search/filter
- [x] User detail view
- [x] User editing capabilities
- [x] User status management (activation/deactivation)
- [x] User deletion
- [x] Password reset

### 4. School/Tenant Management ✅
- [x] School/tenant list with search and filters
  - [x] Pagination support
  - [x] Filter by status, subscription tier
  - [x] Search by name, domain
- [x] School/tenant detail view
  - [x] Basic information (name, domain, contact)
  - [x] Usage statistics
  - [x] Admin users list
- [x] School status monitoring
  - [x] Activity metrics
  - [x] Resource utilization
  - [x] Error logs
- [x] Tenant activation/deactivation
  - [x] Status toggle controls
  - [x] Confirmation workflows
- [x] New tenant provisioning
  - [x] Tenant creation form
  - [x] Initial setup wizard
  - [x] Admin user assignment
- [x] Subscription management
  - [x] Plan selection/modification
  - [x] Billing information
  - [x] Payment history
  - [x] Usage limits configuration

### 5. System Health Monitoring ✅
- [x] Real-time dashboard
- [x] Server status indicators
- [x] Resource utilization metrics
- [x] Error log viewing

### 6. Analytics Dashboard ✅
- [x] User engagement metrics
- [x] Revenue analytics
- [x] Course completion rates
- [x] KPI visualizations

### 7. Push Notifications
- [x] Firebase Cloud Messaging setup
- [x] Critical alert handling
- [x] Notification management

## Development Guidelines

### Environment Management
- Use `make run-dev` for development
- Use `make run-staging` for staging testing
- Use `make run-prod` for production builds

### Code Organization
- Follow MVVM pattern strictly
- Separate business logic from UI
- Use Provider for state management
- Implement proper error handling
- Write unit tests for critical functionality

### Dependencies
- **State Management**: Provider
- **HTTP Client**: Dio
- **Secure Storage**: flutter_secure_storage
- **Push Notifications**: Firebase Cloud Messaging
- **Navigation**: go_router
- **Charts**: fl_chart
- **Local Storage**: Hive + SharedPreferences

## Build Commands

```bash
# Development
make run-dev
make build-dev-apk

# Staging
make run-staging
make build-staging-apk

# Production
make run-prod
make build-prod-apk

# Utilities
make clean
make get
make test
make lint
```

## Status

- [x] Project Setup
- [x] Authentication
- [x] User Management
  - [x] User List View with search and filters
  - [x] User Detail View
  - [x] User Editing
  - [x] User Status Management (Activation/Deactivation)
  - [x] User Deletion
  - [x] Password Reset
- [x] School/Tenant Management
- [x] System Health Monitoring
- [x] Analytics Dashboard
- [ ] Push Notifications