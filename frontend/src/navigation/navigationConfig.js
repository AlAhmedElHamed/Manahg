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
  FaGlobe 
} from 'react-icons/fa';

const navigationConfig = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    icon: <FaHome />,
    path: '/dashboard',
    roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
    badge: null
  },
  {
    id: 'analytics',
    title: 'Analytics',
    icon: <FaChartBar />,
    path: '/analytics',
    roles: ['admin', 'instructor', 'saas'],
    badge: null,
    children: [
      {
        id: 'sales-analytics',
        title: 'Sales Analytics',
        path: '/analytics/sales',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'student-analytics',
        title: 'Student Analytics',
        path: '/analytics/students',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'course-analytics',
        title: 'Course Analytics',
        path: '/analytics/courses',
        roles: ['admin', 'instructor', 'saas']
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
        id: 'all-courses',
        title: 'All Courses',
        path: '/courses/all',
        roles: ['admin', 'instructor', 'student', 'saas']
      },
      {
        id: 'my-courses',
        title: 'My Courses',
        path: '/courses/my-courses',
        roles: ['instructor', 'student']
      },
      {
        id: 'create-course',
        title: 'Create Course',
        path: '/courses/create',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'course-categories',
        title: 'Categories',
        path: '/courses/categories',
        roles: ['admin', 'saas']
      }
    ]
  },
  {
    id: 'funnels',
    title: 'Funnels',
    icon: <FaChartLine />,
    path: '/funnels',
    roles: ['admin', 'instructor', 'saas'],
    badge: { text: 'New', color: 'success' },
    children: [
      {
        id: 'all-funnels',
        title: 'All Funnels',
        path: '/funnels/all',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'create-funnel',
        title: 'Create Funnel',
        path: '/funnels/create',
        roles: ['admin', 'instructor', 'saas']
      },
      {
        id: 'funnel-templates',
        title: 'Templates',
        path: '/funnels/templates',
        roles: ['admin', 'instructor', 'saas']
      }
    ]
  },
  {
    id: 'landing-pages',
    title: 'Landing Pages',
    icon: <FaLaptop />,
    path: '/landing-pages',
    roles: ['admin', 'instructor'],
    badge: null,
    children: [
      {
        id: 'all-landing-pages',
        title: 'All Pages',
        path: '/landing-pages/all',
        roles: ['admin', 'instructor']
      },
      {
        id: 'create-landing-page',
        title: 'Create Page',
        path: '/landing-pages/create',
        roles: ['admin', 'instructor']
      },
      {
        id: 'page-templates',
        title: 'Templates',
        path: '/landing-pages/templates',
        roles: ['admin', 'instructor']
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
        id: 'all-certificates',
        title: 'All Certificates',
        path: '/certificates/all',
        roles: ['admin', 'instructor', 'student']
      },
      {
        id: 'create-certificate',
        title: 'Create Certificate',
        path: '/certificates/create',
        roles: ['admin', 'instructor']
      },
      {
        id: 'certificate-templates',
        title: 'Templates',
        path: '/certificates/templates',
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
        title: 'Dashboard',
        path: '/affiliate/dashboard',
        roles: ['admin', 'instructor', 'affiliate']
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
    id: 'reports',
    title: 'Reports',
    icon: <FaFileAlt />,
    path: '/reports',
    roles: ['admin', 'instructor'],
    badge: null,
    children: [
      {
        id: 'sales-reports',
        title: 'Sales Reports',
        path: '/reports/sales',
        roles: ['admin', 'instructor']
      },
      {
        id: 'student-reports',
        title: 'Student Reports',
        path: '/reports/students',
        roles: ['admin', 'instructor']
      },
      {
        id: 'course-reports',
        title: 'Course Reports',
        path: '/reports/courses',
        roles: ['admin', 'instructor']
      },
      {
        id: 'financial-reports',
        title: 'Financial Reports',
        path: '/reports/financial',
        roles: ['admin']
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
        roles: ['admin', 'saas']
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
    id: 'settings',
    title: 'Settings',
    icon: <FaCog />,
    path: '/settings',
    roles: ['admin', 'instructor', 'student', 'affiliate', 'saas'],
    badge: null,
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

// Filter navigation items by role and add role-based path prefixes
const filterByRole = (role) => {
  const items = navigationConfig.filter(item => item.roles.includes(role));
  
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
  
  return items.map(item => ({
    ...item,
    path: item.path === '/dashboard' ? `${prefix}/dashboard` : `${prefix}${item.path}`,
    children: item.children ? item.children.map(child => ({
      ...child,
      path: `${prefix}${child.path}`
    })) : undefined
  }));
};

// Export role-specific navigation configurations
const roleBasedNavigation = {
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

export default roleBasedNavigation;
export { navigationConfig as allNavigationItems };
