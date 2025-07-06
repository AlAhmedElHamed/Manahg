import React from 'react';
import { 
  FaHome, 
  FaChartBar, 
  FaUsers, 
  FaCog, 
  FaBook, 
  FaShoppingCart, 
  FaComments, 
  FaFileAlt, 
  FaMoneyBillWave, 
  FaQuestionCircle, 
  FaTools, 
  FaUsersCog, 
  FaChartLine, 
  FaLaptop, 
  FaGraduationCap, 
  FaClipboardList, 
  FaEnvelope, 
  FaCalendarAlt, 
  FaHandshake, 
  FaBullhorn, 
  FaGlobe,
  FaTachometerAlt,
  FaServer
} from 'react-icons/fa';

const navigationConfig = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    icon: <FaTachometerAlt />,
    path: '/dashboard',
    roles: ['admin', 'instructor', 'affiliate', 'saas'],
    badge: null
  },
  {
    id: 'student-dashboard',
    title: 'Progress Dashboard',
    icon: <FaTachometerAlt />,
    path: '/dashboard',
    roles: ['student'],
    badge: null,
    children: [
      {
        id: 'progress-overview',
        title: 'Progress Overview',
        path: '/dashboard/progress',
        roles: ['student']
      },
      {
        id: 'learning-goals',
        title: 'Learning Goals',
        path: '/dashboard/goals',
        roles: ['student'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'achievements',
        title: 'Achievements',
        path: '/dashboard/achievements',
        roles: ['student'],
        badge: { text: 'New', color: 'success' }
      }
    ]
  },
  {
    id: 'insights',
    title: 'Insights',
    icon: <FaChartBar />,
    path: '/insights',
    roles: ['admin', 'instructor', 'saas'],
    badge: null,
    children: [
      {
        id: 'dashboard',
        title: 'Overview',
        path: '/insights/dashboard',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'sales-analytics',
        title: 'Sales Analytics',
        path: '/insights/sales',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'student-engagement',
        title: 'Student Engagement',
        path: '/insights/student-engagement',
        roles: ['admin', 'instructor'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'revenue-overview',
        title: 'Revenue Overview',
        path: '/insights/revenue',
        roles: ['admin', 'instructor'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'course-analytics',
        title: 'Course Analytics',
        path: '/insights/courses',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'student-reports',
        title: 'Student Reports',
        path: '/insights/student-reports',
        roles: ['admin', 'instructor']
      },
      {
        id: 'course-reports',
        title: 'Course Reports',
        path: '/insights/course-reports',
        roles: ['admin', 'instructor']
      },
      {
        id: 'financial-reports',
        title: 'Financial Reports',
        path: '/insights/financial',
        roles: ['admin']
      }
    ]
  },
  {
    id: 'courses',
    title: 'Courses',
    icon: <FaBook />,
    path: '/courses',
    roles: ['admin', 'instructor', 'student', 'saas'],
    badge: null,
    children: [
      {
        id: 'course-management',
        title: 'Course Management',
        path: '/courses/management',
        roles: ['admin', 'saas'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'all-courses',
        title: 'All Courses',
        path: '/courses/all',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'learning-path',
        title: 'Learning Path',
        path: '/courses/learning-path',
        roles: ['student'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'my-courses',
        title: 'My Courses',
        path: '/courses/my-courses',
        roles: ['instructor', 'student']
      },
      {
        id: 'resources-hub',
        title: 'Resources Hub',
        path: '/courses/resources',
        roles: ['student'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'create-course',
        title: 'Create Course',
        path: '/courses/create',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'content-library',
        title: 'Content Library',
        path: '/courses/content-library',
        roles: ['admin', 'instructor'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'course-categories',
        title: 'Categories',
        path: '/courses/categories',
        roles: ['admin', 'saas']
      },
      {
        id: 'course-quality',
        title: 'Quality Metrics',
        path: '/courses/quality',
        roles: ['admin'],
        badge: { text: 'New', color: 'success' }
      }
    ]
  },
  {
    id: 'page-builder',
    title: 'Page Builder',
    icon: <FaLaptop />,
    path: '/page-builder',
    roles: ['admin', 'instructor', 'saas'],
    badge: null,
    children: [
      {
        id: 'all-pages',
        title: 'All Pages',
        path: '/page-builder/all',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'funnels',
        title: 'Funnels',
        path: '/page-builder/funnels',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'landing-pages',
        title: 'Landing Pages',
        path: '/page-builder/landing-pages',
        roles: ['admin', 'instructor']
      },
      {
        id: 'create-page',
        title: 'Create Page',
        path: '/page-builder/create',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'templates',
        title: 'Templates',
        path: '/page-builder/templates',
        roles: ['admin', 'instructor', 'saas']
      }
    ]
  },
  {
    id: 'students',
    title: 'Students',
    icon: <FaUsers />,
    path: '/students',
    roles: ['admin', 'instructor'],
    badge: null,
    children: [
      {
        id: 'all-students',
        title: 'All Students',
        path: '/students/all',
        roles: ['admin', 'instructor']
      },
      {
        id: 'add-student',
        title: 'Add Student',
        path: '/students/add',
        roles: ['admin']
      },
      {
        id: 'student-groups',
        title: 'Groups',
        path: '/students/groups',
        roles: ['admin', 'instructor']
      }
    ]
  },
  {
    id: 'quizzes',
    title: 'Quizzes',
    icon: <FaQuestionCircle />,
    path: '/quizzes',
    roles: ['admin', 'instructor', 'student'],
    badge: null,
    children: [
      {
        id: 'all-quizzes',
        title: 'All Quizzes',
        path: '/quizzes/all',
        roles: ['admin', 'instructor', 'student']
      },
      {
        id: 'create-quiz',
        title: 'Create Quiz',
        path: '/quizzes/create',
        roles: ['admin', 'instructor']
      },
      {
        id: 'quiz-results',
        title: 'Results',
        path: '/quizzes/results',
        roles: ['admin', 'instructor']
      }
    ]
  },
  {
    id: 'assignments',
    title: 'Assignments',
    icon: <FaClipboardList />,
    path: '/assignments',
    roles: ['admin', 'instructor', 'student'],
    badge: null,
    children: [
      {
        id: 'all-assignments',
        title: 'All Assignments',
        path: '/assignments/all',
        roles: ['admin', 'instructor', 'student']
      },
      {
        id: 'create-assignment',
        title: 'Create Assignment',
        path: '/assignments/create',
        roles: ['admin', 'instructor']
      },
      {
        id: 'submissions',
        title: 'Submissions',
        path: '/assignments/submissions',
        roles: ['admin', 'instructor']
      }
    ]
  },
  {
    id: 'certificates',
    title: 'Certificates',
    icon: <FaGraduationCap />,
    path: '/certificates',
    roles: ['admin', 'instructor', 'student'],
    badge: null,
    children: [
      {
        id: 'my-certificates',
        title: 'My Certificates',
        path: '/certificates/my',
        roles: ['student']
      },
      {
        id: 'certificate-templates',
        title: 'Templates',
        path: '/certificates/templates',
        roles: ['admin', 'instructor']
      },
      {
        id: 'certificate-automation',
        title: 'Automation',
        path: '/certificates/automation',
        roles: ['admin', 'instructor'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'certificate-settings',
        title: 'Settings',
        path: '/certificates/settings',
        roles: ['admin', 'instructor']
      }
    ]
  },
  {
    id: 'emails',
    title: 'Email Marketing',
    icon: <FaEnvelope />,
    path: '/emails',
    roles: ['admin', 'instructor'],
    badge: null,
    children: [
      {
        id: 'email-campaigns',
        title: 'Campaigns',
        path: '/emails/campaigns',
        roles: ['admin', 'instructor']
      },
      {
        id: 'email-templates',
        title: 'Templates',
        path: '/emails/templates',
        roles: ['admin', 'instructor']
      },
      {
        id: 'email-automation',
        title: 'Automation',
        path: '/emails/automation',
        roles: ['admin', 'instructor']
      },
      {
        id: 'email-subscribers',
        title: 'Subscribers',
        path: '/emails/subscribers',
        roles: ['admin', 'instructor']
      }
    ]
  },
  {
    id: 'ecommerce',
    title: 'E-Commerce',
    icon: <FaShoppingCart />,
    path: '/ecommerce',
    roles: ['admin', 'instructor'],
    badge: null,
    children: [
      {
        id: 'products',
        title: 'Products',
        path: '/ecommerce/products',
        roles: ['admin', 'instructor']
      },
      {
        id: 'orders',
        title: 'Orders',
        path: '/ecommerce/orders',
        roles: ['admin', 'instructor']
      },
      {
        id: 'coupons',
        title: 'Coupons',
        path: '/ecommerce/coupons',
        roles: ['admin', 'instructor']
      },
      {
        id: 'payment-methods',
        title: 'Payment Methods',
        path: '/ecommerce/payment-methods',
        roles: ['admin']
      }
    ]
  },
  {
    id: 'affiliate',
    title: 'Affiliate Program',
    icon: <FaHandshake />,
    path: '/affiliate',
    roles: ['admin', 'instructor', 'affiliate'],
    badge: null,
    children: [
      {
        id: 'affiliate-dashboard',
        title: 'Performance Analytics',
        path: '/affiliate/dashboard',
        roles: ['admin', 'instructor', 'affiliate'],
        badge: null
      },
      {
        id: 'available-courses',
        title: 'Available Courses',
        path: '/affiliate/courses',
        roles: ['affiliate'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'marketing-materials',
        title: 'Marketing Materials',
        path: '/affiliate/marketing',
        roles: ['affiliate'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'affiliate-links',
        title: 'My Links',
        path: '/affiliate/links',
        roles: ['affiliate']
      },
      {
        id: 'affiliate-commissions',
        title: 'Commissions',
        path: '/affiliate/commissions',
        roles: ['admin', 'instructor', 'affiliate']
      },
      {
        id: 'affiliate-settings',
        title: 'Settings',
        path: '/affiliate/settings',
        roles: ['admin']
      }
    ]
  },
  {
    id: 'community',
    title: 'Community',
    icon: <FaComments />,
    path: '/community',
    roles: ['admin', 'instructor', 'student'],
    badge: { text: 'New', color: 'primary' },
    children: [
      {
        id: 'forums',
        title: 'Forums',
        path: '/community/forums',
        roles: ['admin', 'instructor', 'student']
      },
      {
        id: 'discussions',
        title: 'Discussions',
        path: '/community/discussions',
        roles: ['admin', 'instructor', 'student']
      },
      {
        id: 'announcements',
        title: 'Announcements',
        path: '/community/announcements',
        roles: ['admin', 'instructor', 'student']
      }
    ]
  },
  {
    id: 'calendar',
    title: 'Calendar',
    icon: <FaCalendarAlt />,
    path: '/calendar',
    roles: ['admin', 'instructor', 'student'],
    badge: null
  },
  {
    id: 'marketing',
    title: 'Marketing',
    icon: <FaBullhorn />,
    path: '/marketing',
    roles: ['admin', 'instructor'],
    badge: null,
    children: [
      {
        id: 'seo',
        title: 'SEO',
        path: '/marketing/seo',
        roles: ['admin', 'instructor']
      },
      {
        id: 'social-media',
        title: 'Social Media',
        path: '/marketing/social-media',
        roles: ['admin', 'instructor']
      },
      {
        id: 'promotions',
        title: 'Promotions',
        path: '/marketing/promotions',
        roles: ['admin', 'instructor']
      }
    ]
  },

  {
    id: 'finance',
    title: 'Finance',
    icon: <FaMoneyBillWave />,
    path: '/finance',
    roles: ['admin'],
    badge: null,
    children: [
      {
        id: 'business-intelligence',
        title: 'Business Intelligence',
        path: '/finance/business-intelligence',
        roles: ['admin'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'transactions',
        title: 'Transactions',
        path: '/finance/transactions',
        roles: ['admin']
      },
      {
        id: 'payouts',
        title: 'Payouts',
        path: '/finance/payouts',
        roles: ['admin']
      },
      {
        id: 'taxes',
        title: 'Taxes',
        path: '/finance/taxes',
        roles: ['admin']
      },
      {
        id: 'invoices',
        title: 'Invoices',
        path: '/finance/invoices',
        roles: ['admin']
      }
    ]
  },
  {
    id: 'website',
    title: 'Website',
    icon: <FaGlobe />,
    path: '/website',
    roles: ['admin'],
    badge: null,
    children: [
      {
        id: 'pages',
        title: 'Pages',
        path: '/website/pages',
        roles: ['admin']
      },
      {
        id: 'themes',
        title: 'Themes',
        path: '/website/themes',
        roles: ['admin']
      },
      {
        id: 'menus',
        title: 'Menus',
        path: '/website/menus',
        roles: ['admin']
      },
      {
        id: 'widgets',
        title: 'Widgets',
        path: '/website/widgets',
        roles: ['admin']
      }
    ]
  },
  {
    id: 'users',
    title: 'User Management',
    icon: <FaUsersCog />,
    path: '/users',
    roles: ['admin', 'saas'],
    badge: null,
    contextualHelp: {
      title: 'User Management',
      content: 'Manage users, roles, permissions, and access control for your platform.',
      videoUrl: '/help/user-management-overview'
    },
    children: [
      {
        id: 'all-users',
        title: 'All Users',
        path: '/users/all',
        roles: ['admin', 'saas']
      },
      {
        id: 'roles',
        title: 'Roles & Permissions',
        path: '/users/roles',
        roles: ['admin', 'saas'],
        badge: null,
        contextualHelp: {
          title: 'Advanced Permission System',
          content: 'Configure granular access control with feature-level permissions and inheritance.',
          videoUrl: '/help/advanced-permissions'
        },
        permissionLevel: 'advanced'
      },
      {
        id: 'permission-matrix',
        title: 'Permission Matrix',
        path: '/users/permissions',
        roles: ['admin', 'saas'],
        badge: null,
        contextualHelp: {
          title: 'Permission Matrix',
          content: 'Visual interface for managing granular permissions across roles and features.',
          videoUrl: '/help/permission-matrix-guide'
        },
        permissionLevel: 'advanced',
        advancedFeature: true
      },
      {
        id: 'user-groups',
        title: 'User Groups',
        path: '/users/groups',
        roles: ['admin', 'saas'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'feature-access',
        title: 'Feature Access Control',
        path: '/users/feature-access',
        roles: ['admin', 'saas'],
        badge: null,
        contextualHelp: {
          title: 'Progressive Feature Discovery',
          content: 'Configure tiered feature access based on user experience levels.',
          videoUrl: '/help/progressive-features'
        },
        permissionLevel: 'advanced',
        advancedFeature: true
      },
      {
        id: 'add-user',
        title: 'Add User',
        path: '/users/add',
        roles: ['admin', 'saas']
      }
    ]
  },
  {
    id: 'saas-platform',
    title: 'Platform Management',
    icon: <FaServer />,
    path: '/saas',
    roles: ['saas'],
    badge: null,
    children: [
      {
        id: 'multi-tenant',
        title: 'Multi-tenant Management',
        path: '/saas/multi-tenant',
        roles: ['saas'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'white-labeling',
        title: 'White-labeling Controls',
        path: '/saas/white-labeling',
        roles: ['saas'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'marketplace',
        title: 'Marketplace Management',
        path: '/saas/marketplace',
        roles: ['saas'],
        badge: { text: 'New', color: 'success' }
      }
    ]
  },
  {
    id: 'settings',
    title: 'Settings',
    icon: <FaCog />,
    path: '/settings',
    roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
    badge: null,
    contextualHelp: {
      title: 'Settings Help',
      content: 'Configure your account and platform preferences here.',
      videoUrl: '/help/settings-overview'
    },
    children: [
      {
        id: 'general-settings',
        title: 'General',
        path: '/settings/general',
        roles: ['admin', 'saas']
      },
      {
        id: 'profile-settings',
        title: 'Profile',
        path: '/settings/profile',
        roles: ['admin', 'instructor', 'student', 'affiliate', 'saas']
      },
      {
        id: 'dashboard-settings',
        title: 'Dashboard Customization',
        path: '/settings/dashboard',
        roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
        badge: null,
        contextualHelp: {
          title: 'Customize Your Dashboard',
          content: 'Personalize your workspace by choosing which widgets to display and how they are arranged.',
          videoUrl: '/help/dashboard-customization'
        }
      },
      {
        id: 'interface-settings',
        title: 'Interface Preferences',
        path: '/settings/interface',
        roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
        badge: null,
        contextualHelp: {
          title: 'Interface Settings',
          content: 'Customize your navigation experience, theme preferences, and accessibility options.',
          videoUrl: '/help/interface-settings'
        }
      },
      {
        id: 'notification-settings',
        title: 'Notifications',
        path: '/settings/notifications',
        roles: ['admin', 'instructor', 'student', 'affiliate', 'saas']
      },
      {
        id: 'security-settings',
        title: 'Security',
        path: '/settings/security',
        roles: ['admin', 'instructor', 'affiliate', 'saas']
      },
      {
        id: 'billing-settings',
        title: 'Billing',
        path: '/settings/billing',
        roles: ['admin', 'saas']
      },
      {
        id: 'help-settings',
        title: 'Help & Support',
        path: '/settings/help',
        roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
        badge: null,
        contextualHelp: {
          title: 'Help System',
          content: 'Configure your help preferences, access guided tours, and manage contextual assistance.',
          videoUrl: '/help/help-system-overview'
        }
      }
    ]
  },
  {
    id: 'help-support',
    title: 'Help & Support',
    icon: <FaQuestionCircle />,
    path: '/help',
    roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
    badge: null,
    contextualHelp: {
      title: 'Help & Support Center',
      content: 'Access guides, tutorials, and support resources to help you make the most of the platform.',
      videoUrl: '/help/support-overview'
    },
    children: [
      {
        id: 'guided-tours',
        title: 'Guided Tours',
        path: '/help/tours',
        roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
        badge: null,
        contextualHelp: {
          title: 'Interactive Guided Tours',
          content: 'Take interactive tours to learn how to use different features of the platform.',
          videoUrl: '/help/guided-tours-intro'
        }
      },
      {
        id: 'documentation',
        title: 'Documentation',
        path: '/help/docs',
        roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
        contextualHelp: {
          title: 'Documentation Center',
          content: 'Browse comprehensive documentation for all platform features.',
          videoUrl: '/help/documentation-overview'
        }
      },
      {
        id: 'video-tutorials',
        title: 'Video Tutorials',
        path: '/help/videos',
        roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
        contextualHelp: {
          title: 'Video Learning Center',
          content: 'Watch instructional videos to master platform features.',
          videoUrl: '/help/video-tutorials-intro'
        }
      },
      {
        id: 'support-tickets',
        title: 'Support Tickets',
        path: '/help/tickets',
        roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
        contextualHelp: {
          title: 'Support Ticket System',
          content: 'Create and manage support tickets for technical assistance.',
          videoUrl: '/help/ticket-system-guide'
        }
      },
      {
        id: 'faq',
        title: 'FAQ',
        path: '/help/faq',
        roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
        contextualHelp: {
          title: 'Frequently Asked Questions',
          content: 'Find answers to common questions about using the platform.',
          videoUrl: '/help/faq-overview'
        }
      }
    ]
  },
  {
    id: 'tools',
    title: 'Tools',
    icon: <FaTools />,
    path: '/tools',
    roles: ['admin', 'saas'],
    badge: null,
    children: [
      {
        id: 'system-health',
        title: 'System Health Dashboard',
        path: '/tools/system-health',
        roles: ['admin', 'saas'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'content-review',
        title: 'Content Review Workflow',
        path: '/tools/content-review',
        roles: ['admin'],
        badge: { text: 'New', color: 'success' }
      },
      {
        id: 'import-export',
        title: 'Import/Export',
        path: '/tools/import-export',
        roles: ['admin', 'saas']
      },
      {
        id: 'system-status',
        title: 'System Status',
        path: '/tools/system-status',
        roles: ['admin', 'saas']
      },
      {
        id: 'logs',
        title: 'Logs',
        path: '/tools/logs',
        roles: ['admin', 'saas']
      }
    ]
  }
];

// Enhanced filter function with adaptive interface support and contextual features
const filterByRole = (role, userExperienceLevel = 'intermediate', userPreferences = {}) => {
  // Filter items by role
  let items = navigationConfig.filter(item => item.roles.includes(role));
  
  // Add role-based path prefixes based on dashboard flow
  const pathPrefix = {
    'admin': '/admin',
    'instructor': '/instructor', 
    'student': '/student',
    'affiliate': '/affiliate',
    'saas': '/saas',
    'school_admin': '/school'
  };
  
  const prefix = pathPrefix[role] || '';
  
  // Apply progressive feature discovery based on user experience level
  if (userExperienceLevel === 'beginner') {
    // For beginners, filter out advanced features
    items = items.map(item => ({
      ...item,
      children: item.children ? item.children.filter(child => !child.advancedFeature) : undefined
    }));
  }
  
  // Apply user preferences for customizable layout
  if (userPreferences.hiddenItems && userPreferences.hiddenItems.length > 0) {
    items = items.filter(item => !userPreferences.hiddenItems.includes(item.id));
  }
  
  // Apply user preferences for item ordering
  if (userPreferences.itemOrder && userPreferences.itemOrder.length > 0) {
    items.sort((a, b) => {
      const aIndex = userPreferences.itemOrder.indexOf(a.id);
      const bIndex = userPreferences.itemOrder.indexOf(b.id);
      if (aIndex === -1 && bIndex === -1) return 0;
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;
      return aIndex - bIndex;
    });
  }
  
  // Process each item to add contextual information and path prefixes
  return items.map(item => ({
    ...item,
    path: item.path === '/dashboard' ? `${prefix}/dashboard` : `${prefix}${item.path}`,
    children: item.children ? item.children.map(child => ({
      ...child,
      path: `${prefix}${child.path}`,
      // Add contextual help if available
      contextualHelp: child.contextualHelp || item.contextualHelp
    })) : undefined,
    // Support for customizable dashboards
    isDashboard: item.id.includes('dashboard'),
    // Add permission level for granular access control
    permissionLevel: item.permissionLevel || 'standard'
  }));
};

// Create navigation configurations
const createRoleBasedNavigation = () => {
  // Generate role-specific navigation configurations
  return {
    admin: filterByRole('admin'),
    instructor: filterByRole('instructor'),
    student: filterByRole('student'),
    affiliate: filterByRole('affiliate'),
    saas: filterByRole('saas'), // SaaS admins get saas-prefixed paths
    school_admin: filterByRole('admin').map(item => ({ // School admins use admin items but with school prefix
      ...item,
      path: item.path === '/dashboard' ? '/school/dashboard' : `/school${item.path}`,
      children: item.children ? item.children.map(child => ({
        ...child,
        path: `/school${child.path}`
      })) : undefined
    }))
  };
};

// Export the raw navigation config for direct access
export { navigationConfig };

// Export the filter function for custom filtering
export { filterByRole };

// Export the default role-based navigation
export default createRoleBasedNavigation();
export { navigationConfig as allNavigationItems };
