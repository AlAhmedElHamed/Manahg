import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Form, InputGroup, Spinner, Alert } from 'react-bootstrap';
import { FaSearch, FaFilter, FaStar, FaArrowUp, FaFire, FaShoppingCart, FaEye, FaDownload } from 'react-icons/fa';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../utils/api';
import MarketplaceLayout from './common/MarketplaceLayout';
import SearchBar from './common/SearchBar';
import CategoryNavigation from './common/CategoryNavigation';
import ItemCard from './common/ItemCard';
import './MarketplaceHome.css';

/**
 * Unified Marketplace Home Component
 * 
 * Main entry point for the CourseFunnels marketplace featuring:
 * - Featured items
 * - Trending items
 * - Category browsing
 * - Quick search
 * - Marketplace statistics
 */
const MarketplaceHome = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State management
  const [marketplaceData, setMarketplaceData] = useState({
    featuredItems: [],
    trendingItems: [],
    categories: [],
    stats: {
      totalItems: 0,
      totalVendors: 0,
      totalDownloads: 0,
      averageRating: 0
    }
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  
  // Fetch marketplace home data
  const fetchMarketplaceData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await api.get('/marketplace', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data.success) {
        setMarketplaceData(response.data.data);
      } else {
        setError(response.data.message || 'Failed to load marketplace data');
      }
    } catch (err) {
      console.error('Error fetching marketplace data:', err);
      setError('Failed to load marketplace. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, []);
  
  // Load data on component mount
  useEffect(() => {
    fetchMarketplaceData();
  }, [fetchMarketplaceData]);
  
  // Handle search
  const handleSearch = useCallback((query) => {
    if (query.trim()) {
      navigate(`/marketplace/search?q=${encodeURIComponent(query.trim())}`);
    }
  }, [navigate]);
  
  // Handle category selection
  const handleCategorySelect = useCallback((categorySlug) => {
    navigate(`/marketplace/categories/${categorySlug}`);
  }, [navigate]);
  
  // Handle item click
  const handleItemClick = useCallback((itemId) => {
    navigate(`/marketplace/items/${itemId}`);
  }, [navigate]);
  
  // Render loading state
  if (loading) {
    return (
      <MarketplaceLayout>
        <Container className="marketplace-home-loading">
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" size="lg" />
            <p className="mt-3 text-muted">Loading marketplace...</p>
          </div>
        </Container>
      </MarketplaceLayout>
    );
  }
  
  // Render error state
  if (error) {
    return (
      <MarketplaceLayout>
        <Container className="marketplace-home-error">
          <Alert variant="danger" className="text-center">
            <h5>Error Loading Marketplace</h5>
            <p>{error}</p>
            <Button variant="outline-danger" onClick={fetchMarketplaceData}>
              Try Again
            </Button>
          </Alert>
        </Container>
      </MarketplaceLayout>
    );
  }
  
  const { featuredItems, trendingItems, categories, stats } = marketplaceData;
  
  return (
    <MarketplaceLayout>
      <div className="marketplace-home">
        {/* Hero Section */}
        <section className="marketplace-hero">
          <Container>
            <Row className="align-items-center py-5">
              <Col lg={6}>
                <h1 className="marketplace-hero-title">
                  Discover Amazing <span className="text-primary">Learning Resources</span>
                </h1>
                <p className="marketplace-hero-subtitle">
                  Find courses, certificates, integrations, templates, and services 
                  to enhance your educational platform.
                </p>
                
                {/* Quick Search */}
                <div className="marketplace-hero-search mt-4">
                  <SearchBar
                    value={searchQuery}
                    onChange={setSearchQuery}
                    onSearch={handleSearch}
                    placeholder="Search for courses, certificates, integrations..."
                    size="lg"
                  />
                </div>
                
                {/* Quick Stats */}
                <div className="marketplace-stats mt-4">
                  <Row>
                    <Col xs={6} md={3}>
                      <div className="stat-item">
                        <div className="stat-number">{stats.totalItems.toLocaleString()}</div>
                        <div className="stat-label">Items</div>
                      </div>
                    </Col>
                    <Col xs={6} md={3}>
                      <div className="stat-item">
                        <div className="stat-number">{stats.totalVendors.toLocaleString()}</div>
                        <div className="stat-label">Vendors</div>
                      </div>
                    </Col>
                    <Col xs={6} md={3}>
                      <div className="stat-item">
                        <div className="stat-number">{stats.totalDownloads.toLocaleString()}</div>
                        <div className="stat-label">Downloads</div>
                      </div>
                    </Col>
                    <Col xs={6} md={3}>
                      <div className="stat-item">
                        <div className="stat-number">{stats.averageRating.toFixed(1)}</div>
                        <div className="stat-label">Avg Rating</div>
                      </div>
                    </Col>
                  </Row>
                </div>
              </Col>
              
              <Col lg={6}>
                <div className="marketplace-hero-image">
                  <img 
                    src="/images/marketplace-hero.svg" 
                    alt="Marketplace" 
                    className="img-fluid"
                  />
                </div>
              </Col>
            </Row>
          </Container>
        </section>
        
        {/* Category Navigation */}
        <section className="marketplace-categories">
          <Container>
            <CategoryNavigation 
              categories={categories}
              onCategorySelect={handleCategorySelect}
            />
          </Container>
        </section>
        
        {/* Featured Items */}
        {featuredItems.length > 0 && (
          <section className="marketplace-featured py-5">
            <Container>
              <div className="section-header mb-4">
                <Row className="align-items-center">
                  <Col>
                    <h2 className="section-title">
                      <FaFire className="me-2 text-warning" />
                      Featured Items
                    </h2>
                    <p className="section-subtitle text-muted">
                      Hand-picked items recommended by our team
                    </p>
                  </Col>
                  <Col xs="auto">
                    <Button 
                      variant="outline-primary" 
                      onClick={() => navigate('/marketplace/search?featured=true')}
                    >
                      View All Featured
                    </Button>
                  </Col>
                </Row>
              </div>
              
              <Row>
                {featuredItems.slice(0, 8).map((item) => (
                  <Col key={item._id} lg={3} md={4} sm={6} className="mb-4">
                    <ItemCard 
                      item={item}
                      onClick={() => handleItemClick(item._id)}
                      showBadge="featured"
                    />
                  </Col>
                ))}
              </Row>
            </Container>
          </section>
        )}
        
        {/* Trending Items */}
        {trendingItems.length > 0 && (
          <section className="marketplace-trending py-5 bg-light">
            <Container>
              <div className="section-header mb-4">
                <Row className="align-items-center">
                  <Col>
                    <h2 className="section-title">
                      <FaArrowUp className="me-2 text-success" />
                      Trending Now
                    </h2>
                    <p className="section-subtitle text-muted">
                      Popular items that are gaining momentum
                    </p>
                  </Col>
                  <Col xs="auto">
                    <Button 
                      variant="outline-success" 
                      onClick={() => navigate('/marketplace/search?trending=true')}
                    >
                      View All Trending
                    </Button>
                  </Col>
                </Row>
              </div>
              
              <Row>
                {trendingItems.slice(0, 8).map((item) => (
                  <Col key={item._id} lg={3} md={4} sm={6} className="mb-4">
                    <ItemCard 
                      item={item}
                      onClick={() => handleItemClick(item._id)}
                      showBadge="trending"
                    />
                  </Col>
                ))}
              </Row>
            </Container>
          </section>
        )}
        
        {/* Browse by Category */}
        <section className="marketplace-browse-categories py-5">
          <Container>
            <div className="section-header mb-4 text-center">
              <h2 className="section-title">Browse by Category</h2>
              <p className="section-subtitle text-muted">
                Explore our organized collection of educational resources
              </p>
            </div>
            
            <Row>
              {categories.slice(0, 6).map((category) => (
                <Col key={category._id} lg={4} md={6} className="mb-4">
                  <Card 
                    className="category-card h-100 cursor-pointer"
                    onClick={() => handleCategorySelect(category.slug)}
                  >
                    <Card.Body className="text-center">
                      <div className="category-icon mb-3">
                        <i className={`${category.icon} fa-3x`} style={{ color: category.color }}></i>
                      </div>
                      <Card.Title>{category.name}</Card.Title>
                      <Card.Text className="text-muted">
                        {category.description}
                      </Card.Text>
                      <div className="category-stats">
                        <small className="text-muted">
                          {category.itemCount} items
                        </small>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
            
            <div className="text-center mt-4">
              <Button 
                variant="primary" 
                size="lg"
                onClick={() => navigate('/marketplace/categories')}
              >
                View All Categories
              </Button>
            </div>
          </Container>
        </section>
        
        {/* Call to Action */}
        <section className="marketplace-cta py-5 bg-primary text-white">
          <Container>
            <Row className="align-items-center">
              <Col lg={8}>
                <h3>Ready to Share Your Expertise?</h3>
                <p className="mb-0">
                  Join thousands of educators and creators who are monetizing their knowledge 
                  through our marketplace.
                </p>
              </Col>
              <Col lg={4} className="text-lg-end">
                <Button 
                  variant="light" 
                  size="lg"
                  onClick={() => navigate('/marketplace/vendor/register')}
                >
                  Become a Vendor
                </Button>
              </Col>
            </Row>
          </Container>
        </section>
      </div>
    </MarketplaceLayout>
  );
};

export default MarketplaceHome;