import React, {useState, useEffect, useRef, useCallback} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  FaBell, 
  FaQuestion, 
  FaAngleDown, 
  FaSearch,
  FaPlus,
  FaCalendarAlt,
  FaGlobe
} from 'react-icons/fa';
import ThemeSwitcher from '../common/ThemeSwitcher';
import Logo from '../common/Logo';
import './Navbar.css';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTranslation } from 'react-i18next';

const Navbar = ({ toggleSidebar, id }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  
  const { language, changeLanguage } = useLanguage();
  const { t } = useTranslation('courses');
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  
  // Ensure user information is loaded and accessible
  useEffect(() => {
    if (currentUser) {
      console.log('Navbar received user:', currentUser.name, currentUser.role);
      setUserInfo(currentUser);
    } else {
      // Try to get user from localStorage as fallback
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          console.log('Navbar using stored user:', parsedUser.name);
          setUserInfo(parsedUser);
        } catch (err) {
          console.error('Error parsing stored user', err);
        }
      }
    }
  }, [currentUser]);

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
    if (notificationsOpen) setNotificationsOpen(false);
    if (helpOpen) setHelpOpen(false);
    if (languageOpen) setLanguageOpen(false);
  };

  const toggleNotifications = () => {
    setNotificationsOpen(!notificationsOpen);
    if (dropdownOpen) setDropdownOpen(false);
    if (helpOpen) setHelpOpen(false);
    if (languageOpen) setLanguageOpen(false);
  };

  const toggleHelp = () => {
    setHelpOpen(!helpOpen);
    if (dropdownOpen) setDropdownOpen(false);
    if (notificationsOpen) setNotificationsOpen(false);
    if (languageOpen) setLanguageOpen(false);
  };

  const toggleLanguage = () => {
    setLanguageOpen(!languageOpen);
    if (dropdownOpen) setDropdownOpen(false);
    if (notificationsOpen) setNotificationsOpen(false);
    if (helpOpen) setHelpOpen(false);
  };

  const handleLanguageChange = (newLanguage) => {
    changeLanguage(newLanguage);
    setLanguageOpen(false);
  };

  return (
    <nav className="navbar" id={id}>
      <div className="navbar-left">
        <div className="navbar-logo">
          <Logo 
            height="36px" 
            className="navbar"
            alt="Manahg"
            clickable={true}
            onClick={() => navigate('/')}
          />
        </div>
        <div className="navbar-search">
          <label htmlFor="navbar-search-input" className="visually-hidden">Search</label>
          <FaSearch className="navbar-search-icon" />
          <input 
            id="navbar-search-input"
            type="text" 
            placeholder={t('common.search')} 
            aria-label="Search"
          />
        </div>
      </div>
      
      <div className="navbar-right">
        <div className="navbar-date">
          <FaCalendarAlt />
          <span>{new Date().toLocaleDateString(
            language === 'Arabic' ? 'ar-EG' : 
            language === 'French' ? 'fr-FR' : 'en-US', 
            { month: 'short', day: 'numeric', year: 'numeric' }
          )}</span>
        </div>
        
        <div className="navbar-item navbar-theme">
          <ThemeSwitcher variant="dropdown" position="bottom-left" />
        </div>
        
        <div className={`navbar-item navbar-language ${languageOpen ? 'active' : ''}`}>
          <button className="navbar-icon-button language-button" onClick={toggleLanguage}>
            <FaGlobe />
            <span className="language-code">{language === 'English' ? 'EN' : language === 'Arabic' ? 'AR' : 'FR'}</span>
          </button>
          
          {languageOpen && (
            <div className="navbar-dropdown language-dropdown">
              <div className="dropdown-header">
                <h3>{t('navbar.language')}</h3>
              </div>
              <div className="dropdown-body">
                <button 
                  className={`language-item ${language === 'English' ? 'active' : ''}`}
                  onClick={() => handleLanguageChange('English')}
                >
                  <span className="language-name">{t('navbar.english')}</span>
                  <span className="language-native">English</span>
                </button>
                <button 
                  className={`language-item ${language === 'Arabic' ? 'active' : ''}`}
                  onClick={() => handleLanguageChange('Arabic')}
                >
                  <span className="language-name">{t('navbar.arabic')}</span>
                  <span className="language-native">العربية</span>
                </button>
                <button 
                  className={`language-item ${language === 'French' ? 'active' : ''}`}
                  onClick={() => handleLanguageChange('French')}
                >
                  <span className="language-name">{t('navbar.french')}</span>
                  <span className="language-native">Français</span>
                </button>
              </div>
            </div>
          )}
        </div>
        
        <button className="navbar-button create-button">
          <FaPlus />
          <span>{t('common.create')}</span>
        </button>
        
        <div className={`navbar-item navbar-notifications ${notificationsOpen ? 'active' : ''}`}>
          <button className="navbar-icon-button" onClick={toggleNotifications}>
            <FaBell />
            <span className="navbar-badge">3</span>
          </button>
          
          {notificationsOpen && (
            <div className="navbar-dropdown notifications-dropdown">
              <div className="dropdown-header">
                <h3>{t('navbar.notifications')}</h3>
                <button className="mark-all-read">{t('common.markAllRead')}</button>
              </div>
              <div className="dropdown-body">
                <div className="notification-item unread">
                  <div className="notification-icon">
                    <FaBell />
                  </div>
                  <div className="notification-content">
                    <p>Your course "React Fundamentals" has a new student!</p>
                    <span className="notification-time">2 hours ago</span>
                  </div>
                </div>
                <div className="notification-item">
                  <div className="notification-icon">
                    <FaBell />
                  </div>
                  <div className="notification-content">
                    <p>Your funnel "Product Launch" has 5 new conversions</p>
                    <span className="notification-time">Yesterday</span>
                  </div>
                </div>
                <div className="notification-item">
                  <div className="notification-icon">
                    <FaBell />
                  </div>
                  <div className="notification-content">
                    <p>System maintenance scheduled for tomorrow</p>
                    <span className="notification-time">2 days ago</span>
                  </div>
                </div>
              </div>
              <div className="dropdown-footer">
                <Link to="/notifications">{t('common.viewAll')} {t('navbar.notifications')}</Link>
              </div>
            </div>
          )}
        </div>
        
        <div className={`navbar-item navbar-help ${helpOpen ? 'active' : ''}`}>
          <button className="navbar-icon-button" onClick={toggleHelp}>
            <FaQuestion />
          </button>
          
          {helpOpen && (
            <div className="navbar-dropdown help-dropdown">
              <div className="dropdown-header">
                <h3>{t('common.help')}</h3>
              </div>
              <div className="dropdown-body">
                <Link to="/help/getting-started" className="help-item">
                  <div className="help-icon">
                    <FaQuestion />
                  </div>
                  <div className="help-content">
                    <h4>{t('common.gettingStarted')}</h4>
                    <p>{t('common.learnBasics')}</p>
                  </div>
                </Link>
                <Link to="/help/tutorials" className="help-item">
                  <div className="help-icon">
                    <FaQuestion />
                  </div>
                  <div className="help-content">
                    <h4>{t('common.videoTutorials')}</h4>
                    <p>{t('common.stepByStepGuides')}</p>
                  </div>
                </Link>
                <Link to="/help/support" className="help-item">
                  <div className="help-icon">
                    <FaQuestion />
                  </div>
                  <div className="help-content">
                    <h4>{t('common.contactSupport')}</h4>
                    <p>{t('common.getHelpFromTeam')}</p>
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>
        
        <div className={`navbar-item navbar-user ${dropdownOpen ? 'active' : ''}`}>
          <button className="navbar-user-button" onClick={toggleDropdown}>
            <div className="navbar-user-avatar">
              <img 
                src={`https://picsum.photos/seed/${userInfo?.email || 'default'}/40/40`}
                alt="User Avatar" 
                className="user-avatar-img"
              />
            </div>
            <span className="navbar-user-name">{userInfo?.name || t('common.user')}</span>
            <FaAngleDown className="navbar-dropdown-icon" />
          </button>
          
          {dropdownOpen && (
            <div className="navbar-dropdown user-dropdown">
              <div className="dropdown-header">
                <div className="user-info">
                  <div className="user-avatar">
                    <img 
                      src={`https://picsum.photos/seed/${userInfo?.email || 'default'}/60/60`}
                      alt="User Avatar" 
                      className="user-avatar-img"
                    />
                  </div>
                  <div className="user-details">
                    <h3>{userInfo?.name || t('common.user')}</h3>
                    <p>{userInfo?.email || ''}</p>
                    <span className="user-role-badge">
                      {userInfo?.role ? userInfo.role.charAt(0).toUpperCase() + userInfo.role.slice(1) : ''}
                    </span>
                  </div>
                </div>
              </div>
              <div className="dropdown-body">
                <Link to="/profile" className="dropdown-item">
                  <span>{t('navbar.profile')}</span>
                </Link>
                <Link to="/account/settings" className="dropdown-item">
                  <span>{t('navbar.settings')}</span>
                </Link>
                <Link to="/billing" className="dropdown-item">
                  <span>{t('navbar.billing')}</span>
                </Link>
              </div>
              <div className="dropdown-footer">
                <button 
                  className="logout-button"
                  onClick={() => {
                    logout();
                    navigate('/login');
                    setDropdownOpen(false);
                  }}
                >
                  <span>{t('navbar.logout')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

