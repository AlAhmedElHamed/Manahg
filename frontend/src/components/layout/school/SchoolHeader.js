import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaBell, FaQuestion, FaUser, FaCog, FaSignOutAlt } from 'react-icons/fa';
import './SchoolLayout.css';
 


const SchoolHeader = () => {
  const { t } = useTranslation('courses');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHelpMenu, setShowHelpMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  // Mock data for development
  const notificationItems = [
    { id: 1, title: 'New course enrollment', time: '2 hours ago', read: false },
    { id: 2, title: 'Assignment graded', time: '1 day ago', read: true },
    { id: 3, title: 'New discussion post', time: '2 days ago', read: false }
  ];
  
  const helpItems = [
    { id: 1, title: 'Documentation', icon: 'book' },
    { id: 2, title: 'FAQ', icon: 'question-circle' },
    { id: 3, title: 'Contact Support', icon: 'headset' }
  ];
  
  const userMenuItems = [
    { id: 1, title: 'Profile', icon: 'user', action: () => console.log('Navigate to profile') },
    { id: 2, title: 'Settings', icon: 'cog', action: () => console.log('Navigate to settings') },
    { id: 3, title: 'Logout', icon: 'sign-out-alt', action: () => console.log('Logout user') }
  ];
  
  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
    setShowHelpMenu(false);
    setShowUserMenu(false);
  };
  
  const toggleHelpMenu = () => {
    setShowHelpMenu(!showHelpMenu);
    setShowNotifications(false);
    setShowUserMenu(false);
  };
  
  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
    setShowNotifications(false);
    setShowHelpMenu(false);
  };

  return (
    <header className="header school-header">
      <div className="header-content">
        <div className="header-title">
          <h1>{t('school.schoolDashboard', 'School Dashboard')}</h1>
        </div>
        <div className="header-actions">
          <div className="notification-container">
            <button 
              className="icon-button notification-button"
              onClick={toggleNotifications}
              aria-label="Notifications"
            >
              <FaBell />
              <span className="notification-badge">{notificationItems.filter(item => !item.read).length}</span>
            </button>
            {showNotifications && (
              <div className="dropdown-menu notification-menu">
                <h3 className="dropdown-title">{t('common.notifications', 'Notifications')}</h3>
                {notificationItems.length > 0 ? (
                  <ul className="notification-list">
                    {notificationItems.map(item => (
                      <li key={item.id} className={`notification-item ${!item.read ? 'unread' : ''}`}>
                        <div className="notification-content">
                          <h4 className="notification-title">{item.title}</h4>
                          <p className="notification-message">{item.message}</p>
                          <span className="notification-time">{item.time}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="empty-message">No notifications</p>
                )}
              </div>
            )}
          </div>
          
          <div className="help-container">
            <button 
              className="icon-button help-button"
              onClick={toggleHelpMenu}
              aria-label="Help"
            >
              <FaQuestion />
            </button>
            {showHelpMenu && (
              <div className="dropdown-menu help-menu">
                <h3 className="dropdown-title">{t('school.helpTopics', 'Help Topics')}</h3>
                <ul className="help-list">
                  {helpItems.map(item => (
                    <li key={item.id} className="help-item">
                      <a href={item.link} className="help-link">{item.title}</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          
          <div className="user-container">
            <button 
              className="user-button"
              onClick={toggleUserMenu}
              aria-label="User menu"
            >
              <div className="user-avatar">SA</div>
              <span className="user-name">{t('roles.school', 'School Administrator')}</span>
            </button>
            {showUserMenu && (
              <div className="dropdown-menu user-menu">
                <ul className="user-menu-list">
                  {userMenuItems.map(item => (
                    <li key={item.id} className="user-menu-item">
                      <button className="user-menu-button" onClick={item.action}>
                        <span className="user-menu-icon">{item.icon}</span>
                        <span className="user-menu-label">{item.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default SchoolHeader;

