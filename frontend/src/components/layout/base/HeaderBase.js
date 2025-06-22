import React, {useState, useCallback} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext';
import ThemeSwitcher from '../../common/ThemeSwitcher';
import { 
  FaUser, 
  FaBell, 
  FaSignOutAlt, 
  FaCog, 
  FaQuestionCircle,
  FaArrowLeft,
  FaSearch,
  FaGlobe
} from 'react-icons/fa';

/**
 * HeaderBase - Core header component that all role-specific headers will extend
 * 
 * Features:
 * - User profile dropdown
 * - Notifications dropdown
 * - Search functionality
 * - Back to main app button (for admin/saas sections)
 * - Role-specific styling
 * 
 * @param {Object} props Component props
 * @param {string} props.role Role identifier for styling variations
 * @param {string} props.title Title to display in the header
 * @param {boolean} props.showBackButton Whether to show the back button
 * @param {string} props.backButtonUrl URL for the back button
 * @param {React.ReactNode} props.extraControls Additional controls to display in the header
 */
const HeaderBase = ({ 
  role, 
  title, 
  showBackButton = false, 
  backButtonUrl = '/dashboard', 
  extraControls 
}) => {
  const { t } = useTranslation(['common', 'navbar']);
  const { currentUser, logout } = useAuth();
  const { language, changeLanguage } = useLanguage();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    // Navigate to login page after logout
    navigate('/login');
  };

  const toggleUserDropdown = () => {
    setShowUserDropdown(!showUserDropdown);
    if (showNotifications) setShowNotifications(false);
    if (showLanguageDropdown) setShowLanguageDropdown(false);
  };

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
    if (showUserDropdown) setShowUserDropdown(false);
    if (showLanguageDropdown) setShowLanguageDropdown(false);
  };
  
  const toggleLanguageDropdown = () => {
    setShowLanguageDropdown(!showLanguageDropdown);
    if (showUserDropdown) setShowUserDropdown(false);
    if (showNotifications) setShowNotifications(false);
  };
  
  const handleLanguageChange = (newLanguage) => {
    changeLanguage(newLanguage);
    setShowLanguageDropdown(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Implement search functionality
    console.log('Searching for:', searchQuery);
  };

  return (
    <header className={`header ${role}-header`} id="navigation">
      <div className="header-left">
        {showBackButton && (
          <Link 
            to={backButtonUrl} 
            className="header-back-button"
            aria-label={t('common.backToMainApp')}
          >
            <FaArrowLeft />
            <span>{t('common.backToMainApp')}</span>
          </Link>
        )}
        <h1 className="header-title">{title || t(`${role}.dashboard`)}</h1>
      </div>

      <div className="header-center">
        <form className="header-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder={t('common.search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="header-search-input"
          />
          <button type="submit" className="header-search-button" aria-label={t('common.search')}>
            <FaSearch />
          </button>
        </form>
      </div>

      <div className="header-right">
        {extraControls}
        
        <div className="header-theme">
          <ThemeSwitcher variant="icon" className="header-theme-switcher" />
        </div>
        
        <div className="header-language">
          <button 
            className="header-language-button" 
            onClick={toggleLanguageDropdown}
            aria-label={t('navbar.language')}
            aria-expanded={showLanguageDropdown}
          >
            <FaGlobe />
            <span className="language-code">{language === 'en' ? 'EN' : 'AR'}</span>
          </button>
          
          {showLanguageDropdown && (
            <div className="header-language-dropdown">
              <div className="header-language-header">
                <h3>{t('navbar.language')}</h3>
              </div>
              <div className="header-language-list">
                <button 
                  className={`header-language-item ${language === 'en' ? 'active' : ''}`}
                  onClick={() => handleLanguageChange('en')}
                >
                  <span className="language-name">{t('navbar.english')}</span>
                  <span className="language-native">English</span>
                </button>
                <button 
                  className={`header-language-item ${language === 'ar' ? 'active' : ''}`}
                  onClick={() => handleLanguageChange('ar')}
                >
                  <span className="language-name">{t('navbar.arabic')}</span>
                  <span className="language-native">العربية</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="header-notifications">
          <button 
            className="header-notifications-button" 
            onClick={toggleNotifications}
            aria-label={t('common.notifications')}
            aria-expanded={showNotifications}
          >
            <FaBell />
            <span className="header-notifications-badge">3</span>
          </button>
          
          {showNotifications && (
            <div className="header-notifications-dropdown">
              <div className="header-notifications-header">
                <h3>{t('common.notifications')}</h3>
              </div>
              <div className="header-notifications-list">
                <div className="header-notification-item">
                  <div className="header-notification-icon">
                    <FaUser />
                  </div>
                  <div className="header-notification-content">
                    <div className="header-notification-title">{t('notifications.newUser')}</div>
                    <div className="header-notification-time">5 {t('common.minutesAgo')}</div>
                  </div>
                </div>
                <div className="header-notification-item">
                  <div className="header-notification-icon">
                    <FaBell />
                  </div>
                  <div className="header-notification-content">
                    <div className="header-notification-title">{t('notifications.systemUpdate')}</div>
                    <div className="header-notification-time">1 {t('common.hourAgo')}</div>
                  </div>
                </div>
                <div className="header-notification-item">
                  <div className="header-notification-icon">
                    <FaCog />
                  </div>
                  <div className="header-notification-content">
                    <div className="header-notification-title">{t('notifications.settingsChanged')}</div>
                    <div className="header-notification-time">1 {t('common.dayAgo')}</div>
                  </div>
                </div>
              </div>
              <div className="header-notifications-footer">
                <Link to={`/${role}/notifications`}>{t('common.viewAll')}</Link>
              </div>
            </div>
          )}
        </div>

        <div className="header-user">
          <button 
            className="header-user-button" 
            onClick={toggleUserDropdown}
            aria-label={t('common.userMenu')}
            aria-expanded={showUserDropdown}
          >
            <div className="header-user-avatar">
              {currentUser?.avatar ? (
                <img src={currentUser.avatar} alt={currentUser.name} />
              ) : (
                <div className="header-user-initial">
                  {currentUser?.name?.charAt(0) || 'U'}
                </div>
              )}
            </div>
            <div className="header-user-name">{currentUser?.name || t('common.user')}</div>
          </button>
          
          {showUserDropdown && (
            <div className="header-user-dropdown">
              <div className="header-user-dropdown-header">
                <div className="header-user-dropdown-name">{currentUser?.name || t('common.user')}</div>
                <div className="header-user-dropdown-email">{currentUser?.email || ''}</div>
              </div>
              <div className="header-user-dropdown-menu">
                <Link 
                  to={`/${role}/profile`} 
                  className="header-user-dropdown-item"
                  onClick={() => setShowUserDropdown(false)}
                >
                  <FaUser />
                  <span>{t('settings.profile')}</span>
                </Link>
                <Link 
                  to={`/${role}/settings`} 
                  className="header-user-dropdown-item"
                  onClick={() => setShowUserDropdown(false)}
                >
                  <FaCog />
                  <span>{t('settings.settings')}</span>
                </Link>
                <Link 
                  to="/help" 
                  className="header-user-dropdown-item"
                  onClick={() => setShowUserDropdown(false)}
                >
                  <FaQuestionCircle />
                  <span>{t('common.help')}</span>
                </Link>
                <button 
                  onClick={() => {
                    setShowUserDropdown(false);
                    handleLogout();
                  }} 
                  className="header-user-dropdown-item header-user-dropdown-logout"
                >
                  <FaSignOutAlt />
                  <span>{t('common.logout')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

HeaderBase.propTypes = {
  role: PropTypes.string.isRequired,
  title: PropTypes.string,
  showBackButton: PropTypes.bool,
  backButtonUrl: PropTypes.string,
  extraControls: PropTypes.node
};

export default HeaderBase;

