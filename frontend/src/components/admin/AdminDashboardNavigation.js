import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { 
  FaHome, 
  FaUsers, 
  FaBook, 
  FaChartLine, 
  FaCog, 
  FaMoneyBillWave,
  FaShieldAlt,
  FaPlug,
  FaServer,
  FaBars,
  FaTimes
} from 'react-icons/fa';
import './AdminDashboardNavigation.css';

/**
 * AdminDashboardNavigation component
 * 
 * This component provides navigation for the admin dashboard.
 */
const AdminDashboardNavigation = ({ activeSection, onSectionChange, userRole }) => {
  const [expanded, setExpanded] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sections, setSections] = useState([]);
  
  // Define navigation sections based on user role
  useEffect(() => {
    let isMounted = true;
    
    // Define available sections
    const allSections = [
      {
        id: 'dashboard',
        name: 'Dashboard',
        icon: <FaHome />,
        roles: ['admin', 'super_admin', 'manager', 'instructor', 'support', 'content_manager']
      },
      {
        id: 'users',
        name: 'User Management',
        icon: <FaUsers />,
        roles: ['admin', 'super_admin', 'manager'],
        subsections: [
          { id: 'users-list', name: 'All Users' },
          { id: 'roles', name: 'Roles & Permissions' },
          { id: 'teams', name: 'Team Collaboration' }
        ]
      },
      {
        id: 'courses',
        name: 'Courses',
        icon: <FaBook />,
        roles: ['admin', 'super_admin', 'manager', 'instructor', 'content_manager'],
        subsections: [
          { id: 'courses-list', name: 'All Courses' },
          { id: 'categories', name: 'Categories' },
          { id: 'reviews', name: 'Reviews' }
        ]
      },
      {
        id: 'analytics',
        name: 'Analytics',
        icon: <FaChartLine />,
        roles: ['admin', 'super_admin', 'manager', 'instructor'],
        subsections: [
          { id: 'overview', name: 'Overview' },
          { id: 'sales', name: 'Sales Analytics' },
          { id: 'engagement', name: 'User Engagement' },
          { id: 'content', name: 'Content Performance' }
        ]
      },
      {
        id: 'monetization',
        name: 'Monetization',
        icon: <FaMoneyBillWave />,
        roles: ['admin', 'super_admin', 'manager'],
        subsections: [
          { id: 'subscriptions', name: 'Subscription Management' },
          { id: 'bundles', name: 'Bundle Offerings' },
          { id: 'pricing', name: 'Dynamic Pricing' },
          { id: 'upsell', name: 'Upsell/Cross-sell' },
          { id: 'billing', name: 'Billing & Invoices' }
        ]
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        icon: <FaShieldAlt />,
        roles: ['admin', 'super_admin'],
        subsections: [
          { id: 'sso', name: 'SSO Integration' },
          { id: 'advanced-analytics', name: 'Advanced Analytics' },
          { id: 'white-labeling', name: 'White Labeling' },
          { id: 'audit-logs', name: 'Audit Logs' }
        ]
      },
      {
        id: 'integrations',
        name: 'Integrations',
        icon: <FaPlug />,
        roles: ['admin', 'super_admin', 'manager'],
        subsections: [
          { id: 'api', name: 'API Management' },
          { id: 'webhooks', name: 'Webhooks' },
          { id: 'marketplace', name: 'Integration Marketplace' },
          { id: 'documentation', name: 'Developer Docs' }
        ]
      },
      {
        id: 'content-delivery',
        name: 'Content Delivery',
        icon: <FaServer />,
        roles: ['admin', 'super_admin', 'content_manager'],
        subsections: [
          { id: 'cdn', name: 'CDN Configuration' },
          { id: 'streaming', name: 'Adaptive Streaming' },
          { id: 'offline', name: 'Offline Access' },
          { id: 'bandwidth', name: 'Bandwidth Optimization' },
          { id: 'caching', name: 'Caching Strategies' }
        ]
      },
      {
        id: 'settings',
        name: 'Settings',
        icon: <FaCog />,
        roles: ['admin', 'super_admin'],
        subsections: [
          { id: 'general', name: 'General Settings' },
          { id: 'appearance', name: 'Appearance' },
          { id: 'notifications', name: 'Notifications' },
          { id: 'security', name: 'Security' },
          { id: 'advanced', name: 'Advanced' }
        ]
      }
    ];
    
    // Filter sections based on user role
    const filteredSections = userRole 
      ? allSections.filter(section => section.roles.includes(userRole))
      : allSections;
    
    if (isMounted) {
      setSections(filteredSections);
    }
    
    return () => {
      isMounted = false;
    };
  }, [userRole]);
  
  // Toggle sidebar expansion
  const toggleExpanded = () => {
    setExpanded(!expanded);
  };
  
  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };
  
  // Handle section click
  const handleSectionClick = (sectionId) => {
    if (onSectionChange) {
      onSectionChange(sectionId);
    }
    
    // Close mobile menu when a section is selected
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  };
  
  return (
    <>
      {/* Mobile menu toggle */}
      <div className="admin-nav-mobile-toggle">
        <button onClick={toggleMobileMenu}>
          {mobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>
      
      {/* Navigation sidebar */}
      <div className={`admin-dashboard-navigation ${expanded ? 'expanded' : 'collapsed'} ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="admin-nav-header">
          <div className="admin-nav-logo">
            {expanded ? 'CourseFunnels Admin' : 'CF'}
          </div>
          <button className="toggle-button" onClick={toggleExpanded}>
            {expanded ? '«' : '»'}
          </button>
        </div>
        
        <nav className="admin-nav-menu">
          <ul>
            {sections.map(section => (
              <li 
                key={section.id}
                className={`admin-nav-item ${activeSection === section.id ? 'active' : ''}`}
              >
                <div 
                  className="admin-nav-link"
                  onClick={() => handleSectionClick(section.id)}
                >
                  <span className="admin-nav-icon">{section.icon}</span>
                  {(expanded || mobileMenuOpen) && (
                    <span className="admin-nav-label">{section.name}</span>
                  )}
                </div>
                
                {/* Subsections */}
                {(expanded || mobileMenuOpen) && section.subsections && activeSection === section.id && (
                  <ul className="admin-nav-subsections">
                    {section.subsections.map(subsection => (
                      <li 
                        key={subsection.id}
                        className={`admin-nav-subitem ${activeSection === subsection.id ? 'active' : ''}`}
                        onClick={() => handleSectionClick(subsection.id)}
                      >
                        {subsection.name}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
};

// PropTypes validation
AdminDashboardNavigation.propTypes = {
  activeSection: PropTypes.string,
  onSectionChange: PropTypes.func,
  userRole: PropTypes.string
};

// Default props
AdminDashboardNavigation.defaultProps = {
  activeSection: 'dashboard',
  onSectionChange: null,
  userRole: 'admin'
};

export default AdminDashboardNavigation;
