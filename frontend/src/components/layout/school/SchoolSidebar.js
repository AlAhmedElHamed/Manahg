import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Spinner, Alert } from 'react-bootstrap';
import { 
  FaChartBar, 
  FaUsers, 
  FaBook, 
  FaUserGraduate, 
  FaChartLine, 
  FaCog, 
  FaCalendarAlt, 
  FaCertificate, 
  FaFolder 
} from 'react-icons/fa';
import LayoutService from '../../../services/layout.service';
import './SchoolLayout.css';
 


const SchoolSidebar = () => {
  const { t } = useTranslation('courses');
  const location = useLocation();
  const [navigationItems, setNavigationItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Default navigation items in case API fails
  const defaultNavigationItems = [
    { id: 'dashboard', label: t('navigation.dashboard', 'Dashboard'), path: '/school/dashboard', icon: <FaChartBar /> },
    { id: 'courses', label: t('navigation.courses', 'Courses'), path: '/school/courses', icon: <FaBook /> },
    { id: 'students', label: t('navigation.students', 'Students'), path: '/school/students', icon: <FaUserGraduate /> },
    { id: 'instructors', label: t('navigation.instructors', 'Instructors'), path: '/school/instructors', icon: <FaUsers /> },
    { id: 'analytics', label: t('navigation.analytics', 'Analytics'), path: '/school/analytics', icon: <FaChartLine /> },
    { id: 'certificates', label: t('navigation.certificates', 'Certificates'), path: '/school/certificates', icon: <FaCertificate /> },
    { id: 'calendar', label: t('navigation.calendar', 'Calendar'), path: '/school/calendar', icon: <FaCalendarAlt /> },
    { id: 'resources', label: t('navigation.resources', 'Resources'), path: '/school/resources', icon: <FaFolder /> },
    { id: 'settings', label: t('navigation.settings', 'Settings'), path: '/school/settings', icon: <FaCog /> }
  ];

  // Fetch navigation items from API
  useEffect(() => {
    const fetchNavigationItems = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get menu items for school layout
        const menuData = await LayoutService.getMenuItems('school');
        setNavigationItems(menuData || defaultNavigationItems);
      } catch (err) {
        console.error('Error fetching navigation items:', err);
        setError('Failed to load navigation. Using default menu.');
        // Use default navigation items if API fails
        setNavigationItems(defaultNavigationItems);
      } finally {
        setLoading(false);
      }
    };
    
    fetchNavigationItems();
  }, [t]); // Re-fetch when language changes

  // Show loading spinner while fetching data
  if (loading) {
    return (
      <div className="sidebar school-sidebar d-flex justify-content-center align-items-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading navigation...</span>
        </Spinner>
      </div>
    );
  }
  
  // Show error message if there was an error
  if (error && !navigationItems.length) {
    return (
      <div className="sidebar school-sidebar">
        <div className="sidebar-header">
          <h2 className="sidebar-title">Course Funnels</h2>
        </div>
        <Alert variant="danger" className="m-3">
          {error}
          <div className="mt-2">
            <button 
              className="btn btn-sm btn-outline-danger"
              onClick={() => window.location.reload()}
            >
              Reload
            </button>
          </div>
        </Alert>
      </div>
    );
  }

  return (
    <div className="sidebar school-sidebar">
      <div className="sidebar-header">
        <h2 className="sidebar-title">Course Funnels</h2>
        <p className="sidebar-subtitle">{t('roles.school', 'School Administrator')}</p>
      </div>
      <nav className="sidebar-nav">
        <ul className="nav-list">
          {navigationItems.map((item) => (
            <li key={item.id} className="nav-item">
              <Link 
                to={item.path} 
                className={`nav-link ${location.pathname === item.path || location.pathname.startsWith(item.path + '/') ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default SchoolSidebar;

