import React from 'react';
import { Container, Navbar, Nav, Breadcrumb } from 'react-bootstrap';
import { FaStore, FaUser, FaHeart, FaShoppingCart, FaPlus, FaCog, FaHistory, FaBalanceScale, FaBell } from 'react-icons/fa';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import './MarketplaceLayout.css';

/**
 * Marketplace Layout Component
 * 
 * Provides consistent layout structure for all marketplace pages including:
 * - Marketplace-specific navigation
 * - Breadcrumb navigation
 * - User actions (favorites, cart, vendor dashboard)
 * - Responsive design
 */
const MarketplaceLayout = ({ children, breadcrumbs = [], showBreadcrumbs = true }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  
  // Generate default breadcrumbs based on current path
  const generateBreadcrumbs = () => {
    if (breadcrumbs.length > 0) return breadcrumbs;
    
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const crumbs = [{ label: 'Home', href: '/' }];
    
    if (pathSegments.includes('marketplace')) {
      crumbs.push({ label: 'Marketplace', href: '/marketplace' });
      
      // Add specific page breadcrumbs
      if (pathSegments.includes('search')) {
        crumbs.push({ label: 'Search Results', href: location.pathname });
      } else if (pathSegments.includes('categories')) {
        crumbs.push({ label: 'Categories', href: '/marketplace/categories' });
      } else if (pathSegments.includes('items')) {
        crumbs.push({ label: 'Item Details', href: location.pathname });
      } else if (pathSegments.includes('favorites')) {
        crumbs.push({ label: 'My Favorites', href: '/marketplace/favorites' });
      } else if (pathSegments.includes('cart')) {
        crumbs.push({ label: 'Shopping Cart', href: '/marketplace/cart' });
      } else if (pathSegments.includes('purchases')) {
        crumbs.push({ label: 'Purchase History', href: '/marketplace/purchases' });
      } else if (pathSegments.includes('compare')) {
        crumbs.push({ label: 'Compare Items', href: '/marketplace/compare' });
      } else if (pathSegments.includes('vendor')) {
        crumbs.push({ label: 'Vendor Dashboard', href: '/marketplace/vendor' });
      } else if (pathSegments.includes('admin')) {
        crumbs.push({ label: 'Admin', href: '/marketplace/admin' });
        if (pathSegments.includes('dashboard')) {
          crumbs.push({ label: 'Dashboard', href: '/marketplace/admin/dashboard' });
        } else if (pathSegments.includes('users')) {
          crumbs.push({ label: 'User Management', href: '/marketplace/admin/users' });
        } else if (pathSegments.includes('moderation')) {
          crumbs.push({ label: 'Content Moderation', href: '/marketplace/admin/moderation' });
        }
      }
    } else if (pathSegments.includes('notifications')) {
      crumbs.push({ label: 'Notifications', href: '/notifications' });
    }
    
    return crumbs;
  };
  
  const currentBreadcrumbs = generateBreadcrumbs();
  
  return (
    <div className="marketplace-layout">
      {/* Marketplace Navigation */}
      <Navbar bg="white" expand="lg" className="marketplace-navbar border-bottom">
        <Container>
          <Navbar.Brand 
            onClick={() => navigate('/marketplace')} 
            className="marketplace-brand cursor-pointer"
          >
            <FaStore className="me-2" />
            Marketplace
          </Navbar.Brand>
          
          <Navbar.Toggle aria-controls="marketplace-nav" />
          
          <Navbar.Collapse id="marketplace-nav">
            <Nav className="me-auto">
              <Nav.Link 
                onClick={() => navigate('/marketplace')}
                className={location.pathname === '/marketplace' ? 'active' : ''}
              >
                Home
              </Nav.Link>
              <Nav.Link 
                onClick={() => navigate('/marketplace/categories')}
                className={location.pathname.includes('/categories') ? 'active' : ''}
              >
                Categories
              </Nav.Link>
              <Nav.Link 
                onClick={() => navigate('/marketplace/search')}
                className={location.pathname.includes('/search') ? 'active' : ''}
              >
                Browse All
              </Nav.Link>
            </Nav>
            
            <Nav className="marketplace-user-nav">
              {isAuthenticated ? (
                <>
                  {/* Favorites */}
                  <Nav.Link 
                    onClick={() => navigate('/marketplace/favorites')}
                    className="marketplace-nav-icon"
                    title="My Favorites"
                  >
                    <FaHeart />
                    <span className="d-lg-none ms-2">Favorites</span>
                  </Nav.Link>
                  
                  {/* Cart */}
                  <Nav.Link 
                    onClick={() => navigate('/marketplace/cart')}
                    className="marketplace-nav-icon"
                    title="Shopping Cart"
                  >
                    <FaShoppingCart />
                    <span className="d-lg-none ms-2">Cart</span>
                  </Nav.Link>
                  
                  {/* Purchase History */}
                  <Nav.Link 
                    onClick={() => navigate('/marketplace/purchases')}
                    className="marketplace-nav-icon"
                    title="Purchase History"
                  >
                    <FaHistory />
                    <span className="d-lg-none ms-2">Purchases</span>
                  </Nav.Link>
                  
                  {/* Item Comparison */}
                  <Nav.Link 
                    onClick={() => navigate('/marketplace/compare')}
                    className="marketplace-nav-icon"
                    title="Compare Items"
                  >
                    <FaBalanceScale />
                    <span className="d-lg-none ms-2">Compare</span>
                  </Nav.Link>
                  
                  {/* Notifications */}
                  <Nav.Link 
                    onClick={() => navigate('/notifications')}
                    className="marketplace-nav-icon"
                    title="Notifications"
                  >
                    <FaBell />
                    <span className="d-lg-none ms-2">Notifications</span>
                  </Nav.Link>
                  
                  {/* Vendor Dashboard */}
                  {(user?.role === 'instructor' || user?.role === 'admin' || user?.isVendor) && (
                    <Nav.Link 
                      onClick={() => navigate('/marketplace/vendor/dashboard')}
                      className="marketplace-nav-icon"
                      title="Vendor Dashboard"
                    >
                      <FaUser />
                      <span className="d-lg-none ms-2">Vendor</span>
                    </Nav.Link>
                  )}
                  
                  {/* Admin Dashboard */}
                  {user?.role === 'admin' && (
                    <Nav.Link 
                      onClick={() => navigate('/marketplace/admin/dashboard')}
                      className="marketplace-nav-icon"
                      title="Admin Dashboard"
                    >
                      <FaCog />
                      <span className="d-lg-none ms-2">Admin</span>
                    </Nav.Link>
                  )}
                  
                  {/* Add Item */}
                  {(user?.role === 'instructor' || user?.role === 'admin' || user?.isVendor) && (
                    <Nav.Link 
                      onClick={() => navigate('/marketplace/vendor/items/new')}
                      className="marketplace-nav-icon btn btn-primary btn-sm text-white"
                      title="Add New Item"
                    >
                      <FaPlus className="me-1" />
                      <span className="d-none d-md-inline">Add Item</span>
                    </Nav.Link>
                  )}
                </>
              ) : (
                <>
                  <Nav.Link onClick={() => navigate('/auth/login')}>
                    Sign In
                  </Nav.Link>
                  <Nav.Link 
                    onClick={() => navigate('/auth/register')} 
                    className="btn btn-primary btn-sm text-white ms-2"
                  >
                    Sign Up
                  </Nav.Link>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      
      {/* Breadcrumb Navigation */}
      {showBreadcrumbs && currentBreadcrumbs.length > 1 && (
        <div className="marketplace-breadcrumbs bg-light py-2">
          <Container>
            <Breadcrumb className="mb-0">
              {currentBreadcrumbs.map((crumb, index) => (
                <Breadcrumb.Item
                  key={index}
                  active={index === currentBreadcrumbs.length - 1}
                  onClick={() => crumb.href && navigate(crumb.href)}
                  className={crumb.href ? 'cursor-pointer' : ''}
                >
                  {crumb.label}
                </Breadcrumb.Item>
              ))}
            </Breadcrumb>
          </Container>
        </div>
      )}
      
      {/* Main Content */}
      <main className="marketplace-content">
        {children}
      </main>
      
      {/* Marketplace Footer */}
      <footer className="marketplace-footer bg-dark text-white py-4 mt-5">
        <Container>
          <div className="row">
            <div className="col-md-6">
              <h6>CourseFunnels Marketplace</h6>
              <p className="text-muted mb-0">
                Discover and share educational resources with our global community.
              </p>
            </div>
            <div className="col-md-6 text-md-end">
              <div className="marketplace-footer-links">
                <a href="/marketplace/help" className="text-muted me-3">Help</a>
                <a href="/marketplace/terms" className="text-muted me-3">Terms</a>
                <a href="/marketplace/privacy" className="text-muted">Privacy</a>
              </div>
            </div>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default MarketplaceLayout;