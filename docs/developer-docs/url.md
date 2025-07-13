# Dashboard URL Structure

## Main Dashboard URLs

```
/dashboard                       # Main dashboard entry point (redirects to default role dashboard)
/dashboard/admin                 # Admin dashboard
/dashboard/instructor            # Instructor dashboard
/dashboard/student               # Student dashboard
/dashboard/affiliate             # Affiliate dashboard
```

## Admin Dashboard URLs

```
/dashboard/admin                          # Admin main view
/dashboard/admin/analytics                # Analytics overview
/dashboard/admin/users                    # User management
/dashboard/admin/users/:userId            # Specific user details
/dashboard/admin/courses                  # Course management
/dashboard/admin/courses/:courseId        # Specific course details
/dashboard/admin/revenue                  # Revenue reports
/dashboard/admin/settings                 # System settings
/dashboard/admin/subscriptions            # Subscription management
```

## Instructor Dashboard URLs

```
/dashboard/instructor                     # Instructor main view
/dashboard/instructor/courses             # Course management
/dashboard/instructor/courses/:courseId   # Specific course details
/dashboard/instructor/courses/create      # Create new course
/dashboard/instructor/students            # Student management
/dashboard/instructor/analytics           # Course analytics
/dashboard/instructor/revenue             # Revenue reports
/dashboard/instructor/settings            # Instructor settings
```

## Student Dashboard URLs

```
/dashboard/student                        # Student main view
/dashboard/student/courses                # Enrolled courses
/dashboard/student/courses/:courseId      # Specific course view
/dashboard/student/progress               # Learning progress
/dashboard/student/certificates           # Earned certificates
/dashboard/student/settings               # Student settings
/dashboard/student/payments               # Payment history
```

## Affiliate Dashboard URLs

```
/dashboard/affiliate                      # Affiliate main view
/dashboard/affiliate/performance          # Performance metrics
/dashboard/affiliate/campaigns            # Marketing campaigns
/dashboard/affiliate/links                # Affiliate links
/dashboard/affiliate/commissions          # Commission reports
/dashboard/affiliate/payments             # Payment history
/dashboard/affiliate/settings             # Affiliate settings
```

## Shared Feature URLs (accessible from any dashboard)

```
/dashboard/:role/notifications            # Notification center
/dashboard/:role/messages                 # Messaging system
/dashboard/:role/profile                  # User profile
/dashboard/:role/help                     # Help center
```

## Query Parameters

Each dashboard also supports query parameters for filtering and view customization:
- `?view=grid|list` - Layout type
- `?filter=active|archived|etc` - Content filtering
- `?period=day|week|month|year|custom` - Time period for reports
- `?q=searchterm` - Search functionality
