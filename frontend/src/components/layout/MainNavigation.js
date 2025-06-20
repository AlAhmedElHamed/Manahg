import React, {useState, useCallback} from 'react';
import React, { useState } from 'react';
import { Navbar, Nav, Container, NavDropdown, Button, Image } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHome, 
  faBookOpen, 
  faUserShield, 
  faSignOutAlt, 
  faUser, 
  faCog, 
  faTachometerAlt, 
  faChartLine,
  faUsers,
  faCreditCard,
  faStore
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../contexts/AuthContext';

const MainNavigation = () => {
  const [expanded, setExpanded] = useState(false);
  const { currentUser, logout, hasRole, hasPermission } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };
  
  const closeNavbar = () => setExpanded(false);
  
  return (
    <Navbar bg="light" expand="lg" className="shadow-sm" expanded={expanded} onToggle={setExpanded}>
      <Container>
        <Navbar.Brand as={Link} to="/" onClick={closeNavbar}>
          <Image 
            src="/logo.png" 
            alt="CourseFunnels Logo" 
            height="30" 
            className="d-inline-block align-top me-2"
          />
          CourseFunnels
        </Navbar.Brand>
        
        <Navbar.Toggle aria-controls="main-navbar" />
        
        <Navbar.Collapse id="main-navbar">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/" onClick={closeNavbar}>
              <FontAwesomeIcon icon={faHome} className="me-1" /> Home
            </Nav.Link>
            
            <Nav.Link as={Link} to="/courses" onClick={closeNavbar}>
              <FontAwesomeIcon icon={faBookOpen} className="me-1" /> Courses
            </Nav.Link>
            
            <Nav.Link as={Link} to="/marketplace" onClick={closeNavbar}>
              <FontAwesomeIcon icon={faStore} className="me-1" /> Marketplace
            </Nav.Link>
            
            {currentUser && (
              <>
                {hasRole('instructor') && (
                  <NavDropdown title={<><FontAwesomeIcon icon={faBookOpen} className="me-1" /> Instructor</>} id="instructor-dropdown">
                    <NavDropdown.Item as={Link} to="/instructor/courses" onClick={closeNavbar}>
                      My Courses
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/instructor/create-course" onClick={closeNavbar}>
                      Create Course
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/instructor/students" onClick={closeNavbar}>
                      My Students
                    </NavDropdown.Item>
                    {hasPermission('view:analytics') && (
                      <NavDropdown.Item as={Link} to="/instructor/analytics" onClick={closeNavbar}>
                        Analytics
                      </NavDropdown.Item>
                    )}
                  </NavDropdown>
                )}
                
                {hasRole('manager') && (
                  <NavDropdown title={<><FontAwesomeIcon icon={faUsers} className="me-1" /> Manager</>} id="manager-dropdown">
                    <NavDropdown.Item as={Link} to="/manager/team" onClick={closeNavbar}>
                      Team Management
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/manager/analytics" onClick={closeNavbar}>
                      Team Analytics
                    </NavDropdown.Item>
                  </NavDropdown>
                )}
                
                {hasRole('affiliate') && (
                  <NavDropdown title={<><FontAwesomeIcon icon={faChartLine} className="me-1" /> Affiliate</>} id="affiliate-dropdown">
                    <NavDropdown.Item as={Link} to="/affiliate/links" onClick={closeNavbar}>
                      My Links
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/affiliate/commissions" onClick={closeNavbar}>
                      Commissions
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/affiliate/marketing" onClick={closeNavbar}>
                      Marketing Materials
                    </NavDropdown.Item>
                  </NavDropdown>
                )}
                
                {hasRole('admin') && (
                  <NavDropdown title={<><FontAwesomeIcon icon={faTachometerAlt} className="me-1" /> Admin</>} id="admin-dropdown">
                    <NavDropdown.Item as={Link} to="/admin/dashboard" onClick={closeNavbar}>
                      Dashboard
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/admin/users" onClick={closeNavbar}>
                      User Management
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/admin/courses" onClick={closeNavbar}>
                      Course Management
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/admin/subscriptions" onClick={closeNavbar}>
                      Subscription Management
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/admin/coupons" onClick={closeNavbar}>
                      Coupon Management
                    </NavDropdown.Item>
                    <NavDropdown.Divider />
                    <NavDropdown.Item as={Link} to="/admin/access" onClick={closeNavbar}>
                      <FontAwesomeIcon icon={faUserShield} className="me-1" /> Access Management
                    </NavDropdown.Item>
                  </NavDropdown>
                )}
              </>
            )}
          </Nav>
          
          <Nav>
            {currentUser ? (
              <NavDropdown 
                title={
                  <span>
                    <Image 
                      src={currentUser.profileImage || "/default-avatar.png"} 
                      alt="User" 
                      width="30" 
                      height="30" 
                      roundedCircle 
                      className="me-1"
                    />
                    {currentUser.name || currentUser.email}
                  </span>
                } 
                id="user-dropdown"
                align="end"
              >
                <NavDropdown.Item as={Link} to="/profile" onClick={closeNavbar}>
                  <FontAwesomeIcon icon={faUser} className="me-1" /> My Profile
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/settings" onClick={closeNavbar}>
                  <FontAwesomeIcon icon={faCog} className="me-1" /> Settings
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/subscription" onClick={closeNavbar}>
                  <FontAwesomeIcon icon={faCreditCard} className="me-1" /> My Subscription
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>
                  <FontAwesomeIcon icon={faSignOutAlt} className="me-1" /> Logout
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Button 
                  as={Link} 
                  to="/login" 
                  variant="outline-primary" 
                  className="me-2"
                  onClick={closeNavbar}
                >
                  Login
                </Button>
                <Button 
                  as={Link} 
                  to="/register" 
                  variant="primary"
                  onClick={closeNavbar}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default MainNavigation;
