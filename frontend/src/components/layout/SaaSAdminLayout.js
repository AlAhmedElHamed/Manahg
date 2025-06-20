import React, {useState, useEffect, useCallback} from 'react';
import { Container, Row, Col, Nav, Navbar, Button, Dropdown, Spinner, Alert } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faTachometerAlt, 
  faCreditCard, 
  faIdCard, 
  faFileInvoiceDollar, 
  faUserShield, 
  faBuilding, 
  faCog,
  faBars,
  faSignOutAlt,
  faUser,
  faBell,
  faChartBar,
  faBook,
  faFunnelDollar,
  faUsers,
  faQuestionCircle,
  faArrowLeft
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../contexts/AuthContext';
import LayoutService from '../../services/layout.service';
import '../dashboard/Dashboard.css';

// Default styles in case API fails
const defaultStyles = {
  sidebar: {
    backgroundColor: '#f8f9fa',
    transition: 'all 0.2s ease'
  }
};

const SaaSAdminLayout = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [styles, setStyles] = useState(defaultStyles);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const { currentUser } = useAuth();

  // Fetch layout data from API
  useEffect(() => {
    const fetchLayoutData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get layout styles
        const stylesData = await LayoutService.getLayoutStyles('SaaSAdminLayout');
        setStyles(stylesData || defaultStyles);
        
        // Get menu items
        const menuData = await LayoutService.getMenuItems('saas');
        setMenuItems(menuData || defaultMenuItems);
      } catch (err) {
        console.error('Error fetching layout data:', err);
        setError('Failed to load layout data. Using default settings.');
        // Use default menu items if API fails
        setMenuItems(defaultMenuItems);
      } finally {
        setLoading(false);
      }
    };
    
    fetchLayoutData();
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
    // Save preference to user settings
    LayoutService.updateUserLayoutPreferences({ sidebarCollapsed: !sidebarCollapsed })
      .catch(err => console.error('Error saving sidebar preference:', err));
  };

  const isActive = (path) => {
    return location.pathname === path;
  };
  
  // Default menu items in case API fails
  const defaultMenuItems = [
    { id: 'dashboard', label: 'Dashboard', path: '/saas/dashboard', icon: faChartBar },
    { id: 'courses', label: 'Courses', path: '/saas/courses', icon: faBook },
    { id: 'funnels', label: 'Funnels', path: '/saas/funnels', icon: faFunnelDollar },
    { id: 'users', label: 'Users', path: '/saas/users', icon: faUsers },
    { id: 'settings', label: 'Settings', path: '/saas/settings', icon: faCog }
  ];

  // Show loading spinner while fetching data
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading layout...</span>
        </Spinner>
      </div>
    );
  }

  // Show error message if there was an error
  if (error && !menuItems.length) {
    return (
      <Alert variant="danger" className="m-3">
        {error}
        <Button 
          variant="outline-danger" 
          size="sm" 
          className="ms-2"
          onClick={() => window.location.reload()}
        >
          Reload Page
        </Button>
      </Alert>
    );
  }

  return (
    <div className="saas-admin-layout">
      {/* Top Navbar */}
      <Navbar expand="lg" fixed="top" style={styles.topNav}>
        <Container fluid>
          <Button 
            variant="light" 
            className="border-0 me-2"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <FontAwesomeIcon icon={faBars} />
          </Button>
          
          <Navbar.Brand as={Link} to="/admin/saas" className="me-auto d-flex align-items-center">
            <img 
              src="https://cdn.salla.network/images/logo/logo-wide.svg" 
              alt="CourseFunnels" 
              height="30" 
              className="d-inline-block align-top me-2" 
            />
            <span className="fw-bold text-primary">SaaS Admin</span>
          </Navbar.Brand>
          
          <div className="d-flex align-items-center">
            <Link 
              to="/dashboard" 
              className="me-3 d-flex align-items-center text-decoration-none"
              style={styles.mainAppButton}
            >
              <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
              Back to Main App
            </Link>
            
            <Dropdown align="end" className="me-3">
              <Dropdown.Toggle variant="light" id="notification-dropdown" className="border-0 position-relative bg-white">
                <FontAwesomeIcon icon={faBell} className="text-muted" />
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{fontSize: '0.5rem'}}>
                  3
                </span>
              </Dropdown.Toggle>
              <Dropdown.Menu className="shadow-sm border-0">
                <Dropdown.Header>Notifications</Dropdown.Header>
                <Dropdown.Item>New tenant registered</Dropdown.Item>
                <Dropdown.Item>Subscription payment failed</Dropdown.Item>
                <Dropdown.Item>System update available</Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item className="text-center">View all notifications</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
            
            <Dropdown align="end">
              <Dropdown.Toggle variant="light" id="user-dropdown" className="border-0 d-flex align-items-center bg-white">
                <div className="me-2 d-none d-md-block text-end">
                  <div className="small fw-bold">{currentUser?.name || 'Admin User'}</div>
                  <div className="small text-muted">Platform Administrator</div>
                </div>
                <div className="avatar rounded-circle bg-primary text-white d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faUser} />
                </div>
              </Dropdown.Toggle>
              <Dropdown.Menu className="shadow-sm border-0">
                <Dropdown.Item as={Link} to="/profile">
                  <FontAwesomeIcon icon={faUser} className="me-2" />
                  My Profile
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/settings">
                  <FontAwesomeIcon icon={faCog} className="me-2" />
                  Settings
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/help">
                  <FontAwesomeIcon icon={faQuestionCircle} className="me-2" />
                  Help & Support
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item as={Link} to="/logout">
                  <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                  Sign Out
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </Container>
      </Navbar>

      <div className="d-flex" style={{ paddingTop: '56px', minHeight: '100vh' }}>
        {/* Sidebar */}
        <div 
          style={{
            ...styles.sidebar,
            ...(sidebarCollapsed ? styles.sidebarCollapsed : styles.sidebarExpanded),
            position: 'fixed',
            height: 'calc(100vh - 56px)'
          }}
        >
          <div style={styles.sidebarHeader}>
            {!sidebarCollapsed && <span className="fw-bold text-primary">Dashboard</span>}
            {sidebarCollapsed && <span className="fw-bold text-primary">SA</span>}
          </div>
          <Nav className="flex-column">
            {menuItems.map((item, index) => (
              <Nav.Item key={index} style={styles.navItem}>
                <Nav.Link 
                  as={Link} 
                  to={item.path} 
                  style={{
                    ...styles.navLink,
                    ...(isActive(item.path) ? styles.navLinkActive : {})
                  }}
                >
                  <FontAwesomeIcon 
                    icon={item.icon} 
                    style={{
                      ...styles.navIcon,
                      ...(sidebarCollapsed ? {marginRight: 0} : {})
                    }} 
                  />
                  {!sidebarCollapsed && <span>{item.title}</span>}
                </Nav.Link>
              </Nav.Item>
            ))}
          </Nav>
        </div>

        {/* Main Content */}
        <div 
          style={{ 
            ...styles.content,
            marginLeft: sidebarCollapsed ? '60px' : '250px'
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default SaaSAdminLayout;
