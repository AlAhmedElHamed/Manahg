import { 
  FaHome, 
  FaBook, 
  FaFileAlt, 
  FaFunnelDollar, 
  FaShoppingCart, 
  FaChartBar, 
  FaUsers, 
  FaBuilding,
  FaCog,
  FaLightbulb,
  FaDownload,
  FaMobileAlt,
  FaMoneyBillWave,
  FaPlus,
  FaChartLine,
  FaCreditCard,
  FaMoneyCheck,
  FaCalendarAlt,
  FaLink,
  FaTachometerAlt,
  FaUserShield,
  FaGraduationCap,
  FaComments,
  FaTasks,
  FaCertificate,
  FaExchangeAlt,
  FaFileInvoiceDollar,
  FaIdCard,
  FaVideo,
  FaClock,
  FaLock
} from 'react-icons/fa';

// Define navigation items for each role
const navigationConfig = {
  // Admin navigation items
  admin: [
    {
      title: 'Dashboard',
      path: '/admin/dashboard',
      icon: <FaHome />,
      exact: true
    },
    {
      title: 'Users',
      path: '/admin/users',
      icon: <FaUsers />,
    },
    {
      title: 'Roles',
      path: '/admin/roles',
      icon: <FaIdCard />,
    },
    {
      title: 'Permissions',
      path: '/admin/permissions',
      icon: <FaUserShield />,
    },
    {
      title: 'Audit Logs',
      path: '/admin/audit-logs',
      icon: <FaFileAlt />,
    },
    {
      title: 'Access Analytics',
      path: '/admin/access-analytics',
      icon: <FaChartBar />,
    },
    {
      title: 'Subscriptions',
      path: '/admin/subscriptions',
      icon: <FaCreditCard />,
    },
    {
      title: 'Role Assignment',
      path: '/admin/role-assignment',
      icon: <FaUserShield />,
    },
    {
      title: 'Course Reviews',
      path: '/admin/course-reviews',
      icon: <FaBook />,
    },
    {
      title: 'Translations',
      path: '/admin/translations',
      icon: <FaExchangeAlt />,
    },
    {
      title: 'Commission Config',
      path: '/admin/commission-config',
      icon: <FaMoneyBillWave />,
    }
  ],
  
  // SaaS Admin navigation items
  saas: [
    {
      title: 'Dashboard',
      path: '/saas/dashboard',
      icon: <FaTachometerAlt />,
      exact: true
    },
    {
      title: 'Subscriptions',
      path: '/saas/subscriptions',
      icon: <FaCreditCard />,
    },
    {
      title: 'Roles',
      path: '/saas/roles',
      icon: <FaIdCard />,
    },
    {
      title: 'Billing',
      path: '/saas/billing',
      icon: <FaFileInvoiceDollar />,
    },
    {
      title: 'Access',
      path: '/saas/access',
      icon: <FaUserShield />,
    },
    {
      title: 'Tenants',
      path: '/saas/tenants',
      icon: <FaBuilding />,
    },
    {
      title: 'Settings',
      path: '/saas/settings',
      icon: <FaCog />,
    }
  ],
  
  // Instructor navigation items
  instructor: [
    {
      title: 'Dashboard',
      path: '/instructor/dashboard',
      icon: <FaHome />,
      exact: true
    },
    {
      title: 'Courses',
      path: '/instructor/courses',
      icon: <FaBook />,
    },
    {
      title: 'Create Course',
      path: '/instructor/courses/create',
      icon: <FaPlus />,
    },
    {
      title: 'Content Management',
      icon: <FaFileAlt />,
      children: [
        {
          title: 'Video Providers',
          path: '/instructor/videos',
          icon: <FaVideo />,
        },
        {
          title: 'Content Dripping',
          path: '/instructor/content-dripping',
          icon: <FaClock />,
        },
        {
          title: 'Import/Export',
          path: '/instructor/content-import-export',
          icon: <FaExchangeAlt />,
        }
      ]
    },
    {
      title: 'Students',
      path: '/instructor/students',
      icon: <FaUsers />,
    },
    {
      title: 'Analytics',
      path: '/instructor/analytics',
      icon: <FaChartBar />,
    },
    {
      title: 'Revenue',
      path: '/instructor/revenue',
      icon: <FaMoneyBillWave />,
    }
  ],
  
  // Student navigation
  student: [
    {
      title: 'Dashboard',
      path: '/student/dashboard',
      icon: <FaHome />,
      exact: true
    },
    {
      title: 'Offline Content',
      path: '/student/offline-content',
      icon: <FaDownload />,
    },
    {
      title: 'My Courses',
      path: '/student/courses',
      icon: <FaBook />,
    },
    {
      title: 'Progress',
      path: '/student/progress',
      icon: <FaChartLine />,
    },
    {
      title: 'Certificates',
      path: '/student/certificates',
      icon: <FaCertificate />,
    },
    {
      title: 'Discussions',
      path: '/student/discussions',
      icon: <FaComments />,
    },
    {
      title: 'Assignments',
      path: '/student/assignments',
      icon: <FaTasks />,
    }
  ],
  
  // Affiliate navigation items
  affiliate: [
    {
      title: 'Dashboard',
      path: '/affiliate/dashboard',
      icon: <FaHome />,
      exact: true
    },
    {
      title: 'Earnings',
      path: '/affiliate/earnings',
      icon: <FaMoneyBillWave />,
    },
    {
      title: 'Links',
      path: '/affiliate/links',
      icon: <FaLink />,
    },
    {
      title: 'Analytics',
      path: '/affiliate/analytics',
      icon: <FaChartBar />,
    },
    {
      title: 'Payments',
      path: '/affiliate/payments',
      icon: <FaMoneyCheck />,
    },
    {
      title: 'Campaigns',
      path: '/affiliate/campaigns',
      icon: <FaFunnelDollar />,
    }
  ]
};

export default navigationConfig;
