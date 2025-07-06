/**
 * Route Debug Configuration
 * This file contains configuration for the DebugRouteComponent to display
 * appropriate information for each route that hasn't been fully implemented yet.
 */

const routeDebugConfig = {
  // Dashboard routes
  '/saas/dashboard': {
    title: 'SaaS Dashboard',
    description: 'Main dashboard overview for SaaS platform administrators showing key metrics, recent activity, and system status.',
    suggestedComponent: 'SaaSDashboardOverview',
    apiEndpoints: [
      'GET /api/admin/analytics/platform',
      'GET /api/admin/system/performance',
      'GET /api/admin/analytics/recent-activity'
    ],
    expectedData: [
      { metric: 'Total Tenants', value: 124, change: +3.5 },
      { metric: 'Active Users', value: 1250, change: +12.4 },
      { metric: 'Monthly Revenue', value: '$45,678', change: +7.2 },
      { metric: 'System Health', value: '98%', change: -0.5 }
    ]
  },
  
  // Analytics routes
  '/saas/analytics/sales': {
    title: 'Sales Analytics',
    description: 'Detailed sales analytics for the entire platform, including revenue breakdown by plan, customer acquisition costs, and revenue trends.',
    suggestedComponent: 'SalesPlatformAnalytics',
    apiEndpoints: [
      'GET /api/admin/analytics/revenue',
      'GET /api/admin/analytics/sales/breakdown',
      'GET /api/admin/analytics/trends/sales'
    ],
    expectedData: [
      { period: 'This Month', revenue: '$24,500', transactions: 315, avgOrderValue: '$77.78' },
      { period: 'Last Month', revenue: '$22,800', transactions: 298, avgOrderValue: '$76.51' },
      { period: 'Year To Date', revenue: '$156,000', transactions: 1876, avgOrderValue: '$83.15' }
    ]
  },
  
  '/saas/analytics/students': {
    title: 'Student Analytics',
    description: 'Analytics focused on student acquisition, engagement, and retention across the platform.',
    suggestedComponent: 'StudentPlatformAnalytics',
    apiEndpoints: [
      'GET /api/admin/analytics/users/students',
      'GET /api/admin/analytics/engagement'
    ],
    expectedData: [
      { metric: 'New Enrollments', value: 287, change: +12.5 },
      { metric: 'Course Completion Rate', value: '68%', change: +3.2 },
      { metric: 'Student Retention', value: '74%', change: -1.5 },
      { metric: 'Avg. Learning Hours', value: '6.3 hrs/week', change: +0.8 }
    ]
  },
  
  '/saas/analytics/courses': {
    title: 'Course Analytics',
    description: 'Insights into course performance, popularity, and engagement metrics across all tenants.',
    suggestedComponent: 'CoursePlatformAnalytics',
    apiEndpoints: [
      'GET /api/admin/analytics/courses',
      'GET /api/admin/analytics/engagement/courses'
    ],
    expectedData: [
      { courseID: 'CRS-001', title: 'Introduction to Marketing', enrollments: 1245, completionRate: '72%', avgRating: 4.7 },
      { courseID: 'CRS-002', title: 'Advanced Data Analysis', enrollments: 876, completionRate: '64%', avgRating: 4.8 },
      { courseID: 'CRS-003', title: 'Business Communication', enrollments: 1587, completionRate: '81%', avgRating: 4.9 }
    ]
  },

  // Insights routes
  '/saas/insights/dashboard': {
    title: 'Insights Overview',
    description: 'Platform-wide insights dashboard summarizing key performance indicators and trends.',
    suggestedComponent: 'PlatformInsightsDashboard',
    apiEndpoints: [
      'GET /api/admin/analytics/insights/summary',
      'GET /api/admin/analytics/platform'
    ],
    expectedData: [
      { category: 'Growth', metrics: { newUsers: 325, newTenants: 8, courseCreationRate: '+12%' }},
      { category: 'Engagement', metrics: { dailyActiveUsers: 4500, avgSessionTime: '34min', learningHours: 12500 }},
      { category: 'Revenue', metrics: { monthlyRecurring: '$87,500', avgTenantSpend: '$1,240', yearOverYear: '+18%' }}
    ]
  },

  // Course Management Routes
  '/saas/courses/all': {
    title: 'All Courses',
    description: 'Platform-wide course catalog management with filtering and bulk operations.',
    suggestedComponent: 'PlatformCourseCatalog',
    apiEndpoints: [
      'GET /api/admin/courses',
      'PUT /api/admin/courses/:id',
      'DELETE /api/admin/courses/:id'
    ],
    expectedData: [
      { id: 'CRS-001', title: 'Introduction to Marketing', author: 'Marketing Institute', tenantId: 'TNT-001', status: 'Published', students: 145 },
      { id: 'CRS-002', title: 'Advanced Data Analysis', author: 'Data Academy', tenantId: 'TNT-003', status: 'Published', students: 89 },
      { id: 'CRS-003', title: 'Business Communication', author: 'Business School', tenantId: 'TNT-002', status: 'Draft', students: 0 }
    ]
  },

  '/saas/courses/create': {
    title: 'Create Course',
    description: 'Create new courses for specific tenants or as platform-wide templates.',
    suggestedComponent: 'PlatformCourseCreator',
    apiEndpoints: [
      'GET /api/admin/tenants',
      'POST /api/admin/courses',
      'GET /api/admin/courses/templates'
    ],
    expectedData: {
      title: '',
      description: '',
      tenantId: '',
      isTemplate: false,
      modules: [],
      settings: {
        visibility: 'private',
        enrollmentType: 'open',
        certificateEnabled: true
      }
    }
  },

  // Page Builder Routes
  '/saas/page-builder/all': {
    title: 'All Pages',
    description: 'Manage all landing pages, templates and website pages across the platform.',
    suggestedComponent: 'PageLibrary',
    apiEndpoints: [
      'GET /api/admin/pages',
      'PUT /api/admin/pages/:id',
      'DELETE /api/admin/pages/:id'
    ],
    expectedData: [
      { id: 'PG-001', title: 'Course Landing Page', type: 'landing', tenant: 'Marketing Institute', lastModified: '2025-06-12' },
      { id: 'PG-002', title: 'Enrollment Thank You', type: 'funnel', tenant: 'All Tenants', lastModified: '2025-06-08' },
      { id: 'PG-003', title: 'Course Catalog', type: 'website', tenant: 'Business School', lastModified: '2025-06-15' }
    ]
  },

  // User Management Routes
  '/saas/users/all': {
    title: 'All Users',
    description: 'Platform-wide user management for all user types across all tenants.',
    suggestedComponent: 'PlatformUserManagement',
    apiEndpoints: [
      'GET /api/admin/users',
      'PUT /api/admin/users/:id',
      'DELETE /api/admin/users/:id',
      'POST /api/admin/users/:id/status'
    ],
    expectedData: [
      { id: 'USR-001', name: 'Jane Smith', email: 'jane@example.com', role: 'instructor', tenant: 'Marketing Institute', status: 'active', lastLogin: '2025-07-03' },
      { id: 'USR-002', name: 'John Doe', email: 'john@example.com', role: 'student', tenant: 'Data Academy', status: 'active', lastLogin: '2025-07-02' },
      { id: 'USR-003', name: 'Alex Wong', email: 'alex@example.com', role: 'admin', tenant: 'Business School', status: 'inactive', lastLogin: '2025-06-15' }
    ]
  },

  // Default configuration for routes without specific configs
  default: {
    title: 'Component Not Yet Implemented',
    description: 'This route needs a proper component implementation.',
    suggestedComponent: '',
    apiEndpoints: [],
    expectedData: []
  }
};

/**
 * Get debug configuration for a specific route
 * @param {string} path - The current route path
 * @return {object} - The debug configuration for the route or default config
 */
export const getRouteDebugConfig = (path) => {
  return routeDebugConfig[path] || routeDebugConfig.default;
};

export default routeDebugConfig;
