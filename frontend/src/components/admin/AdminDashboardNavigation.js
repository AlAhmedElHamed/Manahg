import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation('dashboard');
  const [expanded, setExpanded] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sections, setSections] = useState([]);
  
  // Define navigation sections based on user role
  useEffect(() => {
    let isMounted = trueconst allSections = mockData.AdminDashboardNavigation_allSections;gation.advanced') }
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
            {expanded ? t('admin.navigation.courseFunnelsAdmin') : t('admin.navigation.cf')}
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

