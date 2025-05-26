import React, {useState, useCallback, useEffect} from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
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
  FaMobileAlt,
  FaAngleDown,
  FaAngleUp,
  FaBars,
  FaUserShield,
  FaSignOutAlt,
  FaMoneyBillWave,
  FaPlus,
  FaChartLine,
  FaCreditCard,
  FaMoneyCheck,
  FaCalendarAlt,
  FaLink,
  FaTachometerAlt
} from 'react-icons/fa';
import './Sidebar.css';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const location = useLocation();
  const [expandedMenus, setExpandedMenus] = useState({});
  const { currentUser } = useAuth();
  const [userRole, setUserRole] = useState(null);
  
  // Determine user role from currentUser or localStorage
  useEffect(() => {
    if (currentUser && currentUser.role) {
      setUserRole(currentUser.role);
      console.log('Sidebar: User role from context:', currentUser.role);
    } else {
      // Try to get from localStorage as fallback
      try {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          if (parsedUser.role) {
            setUserRole(parsedUser.role);
            console.log('Sidebar: User role from localStorage:', parsedUser.role);
          }
        }
      } catch (err) {
        console.error('Error getting role from localStorage', err);
      }
    }
  }, [currentUser]);
  
  // Determine role-based flags
  const isSuperAdmin = userRole === 'superadmin';
  const isAdmin = userRole === 'admin';
  const isInstructor = userRole === 'instructor';
  const isStudent = userRole === 'student' || userRole === 'user'; // Regular users should see the student dashboard
  const isAffiliate = userRole === 'affiliate';
  
  console.log('Sidebar user role:', userRole, '- isStudent:', isStudent);

  const toggleSubmenu = (menuKey) => {
    setExpandedMenus({
      ...expandedMenus,
      [menuKey]: !expandedMenus[menuKey]
    });
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  // Define role-specific menu items
  const getMenuItemsByRole = () => {
    // Common items for all roles
    const commonItems = [
      {
        title: 'Home',
        path: userRole ? `/dashboard/${userRole}` : '/dashboard',
        icon: <FaHome />,
      },
    ];
    
    // SuperAdmin-specific items
    const superAdminItems = [
      {
        title: 'Platform Control',
        path: '/dashboard/superadmin',
        icon: <FaTachometerAlt />,
      },
      {
        title: 'Tenant Management',
        path: '/admin/saas/tenants',
        icon: <FaBuilding />,
      },
      {
        title: 'Subscription Plans',
        path: '/admin/saas/subscriptions',
        icon: <FaCreditCard />,
      },
      {
        title: 'Platform Security',
        path: '/admin/saas/access',
        icon: <FaUserShield />,
      },
      {
        title: 'System Settings',
        path: '/admin/saas/settings',
        icon: <FaCog />,
      },
      {
        title: 'Billing Analytics',
        path: '/admin/saas/billing',
        icon: <FaMoneyBillWave />,
      },
      {
        title: 'User Roles',
        path: '/admin/saas/roles',
        icon: <FaUsers />,
      },
    ];
    
    // Admin-specific items
    const adminItems = [
      {
        title: 'Analytics',
        path: '/dashboard/admin/analytics',
        icon: <FaChartBar />,
      },
      {
        title: 'Users',
        path: '/dashboard/admin/users',
        icon: <FaUsers />,
      },
      {
        title: 'Courses',
        path: '/dashboard/admin/courses',
        icon: <FaBook />,
      },
      {
        title: 'Revenue',
        path: '/dashboard/admin/revenue',
        icon: <FaMoneyBillWave />,
      },
      {
        title: 'Settings',
        path: '/dashboard/admin/settings',
        icon: <FaCog />,
      },
      {
        title: 'Subscriptions',
        path: '/dashboard/admin/subscriptions',
        icon: <FaShoppingCart />,
      },
      {
        title: 'Landing Pages',
        path: '/dashboard/admin/landing-pages',
        icon: <FaFileAlt />,
      },
      {
        title: 'Funnels',
        path: '/dashboard/admin/funnels',
        icon: <FaFunnelDollar />,
      },
      {
        title: 'Contacts',
        path: '/dashboard/admin/contacts',
        icon: <FaUsers />,
      },
      {
        title: 'Integrations',
        path: '/dashboard/admin/integrations',
        icon: <FaBuilding />,
      },
    ];
    
    // Instructor-specific items
    const instructorItems = [
      {
        title: 'Courses',
        path: '/dashboard/instructor/courses',
        icon: <FaBook />,
      },
      {
        title: 'Create Course',
        path: '/dashboard/instructor/courses/create',
        icon: <FaPlus />,
      },
      {
        title: 'Students',
        path: '/dashboard/instructor/students',
        icon: <FaUsers />,
      },
      {
        title: 'Analytics',
        path: '/dashboard/instructor/analytics',
        icon: <FaChartBar />,
      },
      {
        title: 'Revenue',
        path: '/dashboard/instructor/revenue',
        icon: <FaMoneyBillWave />,
      },
      {
        title: 'Settings',
        path: '/dashboard/instructor/settings',
        icon: <FaCog />,
      },
    ];
    
    // Student-specific items
    const studentItems = [
      {
        title: 'My Courses',
        path: '/dashboard/student/courses',
        icon: <FaBook />,
      },
      {
        title: 'Progress',
        path: '/dashboard/student/progress',
        icon: <FaChartLine />,
      },
      {
        title: 'Certificates',
        path: '/dashboard/student/certificates',
        icon: <FaFileAlt />,
      },
      {
        title: 'Settings',
        path: '/dashboard/student/settings',
        icon: <FaCog />,
      },
      {
        title: 'Payments',
        path: '/dashboard/student/payments',
        icon: <FaCreditCard />,
      },
    ];
    
    // Affiliate-specific items
    const affiliateItems = [
      {
        title: 'Dashboard',
        path: '/dashboard/affiliate',
        icon: <FaTachometerAlt />,
      },
      {
        title: 'Marketing Materials',
        path: '/dashboard/affiliate/materials',
        icon: <FaFileAlt />,
      },
      {
        title: 'Tracking Links',
        path: '/dashboard/affiliate/links',
        icon: <FaLink />,
      },
      {
        title: 'Commissions',
        path: '/dashboard/affiliate/commissions',
        icon: <FaMoneyBillWave />,
      },
      {
        title: 'Analytics',
        path: '/dashboard/affiliate/analytics',
        icon: <FaChartBar />,
      },
      {
        title: 'Payouts',
        path: '/dashboard/affiliate/payouts',
        icon: <FaMoneyCheck />,
      },
    ];
    
    // Return appropriate items based on role
    if (isSuperAdmin) {
      return [...commonItems, ...superAdminItems];
    } else if (isAdmin) {
      return [...commonItems, ...adminItems];
    } else if (isInstructor) {
      return [...commonItems, ...instructorItems];
    } else if (isStudent) {
      return [...commonItems, ...studentItems];
    } else if (isAffiliate) {
      return [...commonItems, ...affiliateItems];
    } else {
      // Default to student menu if role unknown
      return [...commonItems, ...studentItems];
    }
  };
  
  const menuItems = getMenuItemsByRole();

  return (
    <>
      <div className={`sidebar ${isOpen ? '' : 'closed'}`}>
        <div className="sidebar-header">
          <Link to="/dashboard" className="sidebar-logo">
            <img src="https://cdn.salla.network/images/logo/logo-wide.svg" alt="CourseFunnels" />
            <span>CourseFunnels</span>
          </Link>
          <button className="sidebar-toggle" onClick={toggleSidebar}>
            <span></span>
          </button>
        </div>
        <div className="sidebar-search">
          <label htmlFor="sidebar-search-input" className="visually-hidden">Search sidebar</label>
          <input 
            id="sidebar-search-input"
            type="text" 
            placeholder="Search..." 
            aria-label="Search sidebar"
          />
        </div>
        <nav className="sidebar-nav">
          <ul className="sidebar-menu">
            {menuItems.map((item, index) => (
              <li 
                key={index} 
                className={`sidebar-menu-item ${item.submenu && expandedMenus[item.key] ? 'expanded' : ''} ${isActive(item.path) ? 'active' : ''}`}
                data-highlight={item.highlight ? "true" : "false"}
              >
                {item.submenu ? (
                  <>
                    <button 
                      className="sidebar-menu-button"
                      onClick={() => toggleSubmenu(item.key)}
                    >
                      <span className="sidebar-menu-icon">{item.icon}</span>
                      <span className="sidebar-menu-text">{item.title}</span>
                      <span className="sidebar-menu-arrow">
                        {expandedMenus[item.key] ? <FaAngleUp /> : <FaAngleDown />}
                      </span>
                    </button>
                    <ul 
                      className="sidebar-submenu"
                      style={{ 
                        maxHeight: expandedMenus[item.key] ? `${item.items.length * 40}px` : '0'
                      }}
                    >
                      {item.items.map((subItem, subIndex) => (
                        <li 
                          key={subIndex} 
                          className={`sidebar-submenu-item ${
                            isActive(subItem.path) ? 'active' : ''
                          }`}
                        >
                          <Link to={subItem.path} className="sidebar-submenu-link">
                            <span className="sidebar-submenu-text">{subItem.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <Link to={item.path} className="sidebar-menu-link">
                    <span className="sidebar-menu-icon">{item.icon}</span>
                    <span className="sidebar-menu-text">{item.title}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              <img 
                src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100&q=80" 
                alt="User Avatar" 
              />
            </div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">John Doe</span>
              <span className="sidebar-user-role">Administrator</span>
            </div>
          </div>
        </div>
      </div>
      
      {!isOpen && (
        <button className="sidebar-toggle-fixed" onClick={toggleSidebar}>
          <FaBars />
        </button>
      )}
    </>
  );
};

export default Sidebar;
