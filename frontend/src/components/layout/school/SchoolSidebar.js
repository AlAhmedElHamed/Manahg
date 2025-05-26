import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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
import './SchoolLayout.css';

const SchoolSidebar = () => {
  const { t } = useTranslation();
  const location = useLocation();
  
  const navigationItems = [
    {
      id: 'dashboard',
      label: t('navigation.school.Dashboard', 'Dashboard'),
      icon: <FaChartBar />,
      path: '/school/dashboard'
    },
    {
      id: 'teachers',
      label: t('navigation.school.Teachers', 'Teachers'),
      icon: <FaUsers />,
      path: '/school/teachers'
    },
    {
      id: 'courses',
      label: t('navigation.school.Courses', 'Courses'),
      icon: <FaBook />,
      path: '/school/courses'
    },
    {
      id: 'students',
      label: t('navigation.school.Students', 'Students'),
      icon: <FaUserGraduate />,
      path: '/school/students'
    },
    {
      id: 'analytics',
      label: t('navigation.school.Analytics', 'Analytics'),
      icon: <FaChartLine />,
      path: '/school/analytics'
    },
    {
      id: 'calendar',
      label: t('navigation.school.Calendar', 'Calendar'),
      icon: <FaCalendarAlt />,
      path: '/school/calendar'
    },
    {
      id: 'certificates',
      label: t('navigation.school.Certificates', 'Certificates'),
      icon: <FaCertificate />,
      path: '/school/certificates'
    },
    {
      id: 'resources',
      label: t('navigation.school.Resources', 'Resources'),
      icon: <FaFolder />,
      path: '/school/resources'
    },
    {
      id: 'settings',
      label: t('navigation.school.Settings', 'Settings'),
      icon: <FaCog />,
      path: '/school/settings'
    }
  ];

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
