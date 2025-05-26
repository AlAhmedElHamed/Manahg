import React, {useState, useCallback} from 'react';
import { Container, Row, Col, Nav, Navbar, Button, Dropdown } from 'react-bootstrap';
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
  faQuestionCircle,
  faArrowLeft
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../contexts/AuthContext';
import '../dashboard/Dashboard.css';

// Custom CSS for SaaS Admin Layout
const styles = {
  sidebar: {
    backgroundColor: '#f8f9fa',
    borderRight: '1px solid #e9ecef',
    boxShadow: '0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)',
    transition: 'width 0.3s ease, transform 0.3s ease',
    zIndex: 1030,
    overflow: 'hidden'
  },
  sidebarCollapsed: {
    width: '60px'
  },
  sidebarExpanded: {
    width: '250px'
  },
  sidebarHeader: {
    padding: '1rem',
    borderBottom: '1px solid #e9ecef',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  navItem: {
    borderBottom: '1px solid #e9ecef',
    transition: 'background-color 0.2s ease'
  },
  navLink: {
    color: '#495057',
    padding: '0.75rem 1rem',
    display: 'flex',
    alignItems: 'center',
    textDecoration: 'none',
    transition: 'all 0.2s ease'
  },
  navLinkActive: {
    backgroundColor: '#4e73df',
    color: '#fff',
    fontWeight: 500
  },
  navIcon: {
    width: '20px',
    textAlign: 'center',
    marginRight: '10px',
    fontSize: '1rem'
  },
  content: {
    backgroundColor: '#f8f9fa',
    minHeight: 'calc(100vh - 56px)',
    transition: 'margin-left 0.3s ease',
    padding: '1.5rem'
  },
  topNav: {
    backgroundColor: '#fff',
    borderBottom: '1px solid #e9ecef',
    boxShadow: '0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)',
    padding: '0.5rem 1rem'
  },
  mainAppButton: {
    fontSize: '0.875rem',
    padding: '0.375rem 0.75rem',
    backgroundColor: 'transparent',
    color: '#4e73df',
    border: '1px solid #4e73df',
    borderRadius: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    textDecoration: 'none',
    transition: 'all 0.2s ease'
  }
};

const SaaSAdminLayout = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();
  const { currentUser } = useAuth();

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const menuItems = [
    {
      title: 'Dashboard',
      path: '/admin/saas',
      icon: faTachometerAlt,
      exact: true
    },
    {
      title: 'Subscription Plans',
      path: '/admin/saas/subscriptions',
      icon: faCreditCard
    },
    {
      title: 'User Roles',
      path: '/admin/saas/roles',
      icon: faIdCard
    },
    {
      title: 'Billing Analytics',
      path: '/admin/saas/billing',
      icon: faFileInvoiceDollar
    },
    {
      title: 'Access Management',
      path: '/admin/saas/access',
      icon: faUserShield
    },
    {
      title: 'Tenant Management',
      path: '/admin/saas/tenants',
      icon: faBuilding
    },
    {
      title: 'System Settings',
      path: '/admin/saas/settings',
      icon: faCog
    }
  ];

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
