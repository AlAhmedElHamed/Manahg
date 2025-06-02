import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Form, 
  Button, InputGroup, Pagination, 
  Spinner, Alert, Tabs, Tab
} from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import CertificateMarketplaceListing from './CertificateMarketplaceListing';
import './CertificateMarketplace.css';

/**
 * Certificate Marketplace Component
 * 
 * Main marketplace page for browsing and searching certificates
 */
const CertificateMarketplace = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  
  // State for search and filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('query') || '');
  const [filters, setFilters] = useState({
    tags: searchParams.get('tags') || '',
    issuer: searchParams.get('issuer') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    currency: searchParams.get('currency') || 'all'
  });
  
  // State for search results
  const [certificates, setCertificates] = useState([]);
  const [pagination, setPagination] = useState({
    totalCount: 0,
    totalPages: 0,
    currentPage: parseInt(searchParams.get('page')) || 1,
    hasNextPage: false,
    hasPrevPage: false
  });
  
  // State for popular and recent listings
  const [popularListings, setPopularListings] = useState([]);
  const [recentListings, setRecentListings] = useState([]);
  const [marketplaceStats, setMarketplaceStats] = useState(null);
  
  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('browse');
  
  // Load certificates based on search and filters
  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        setLoading(true);
        
        // Build query parameters
        const params = new URLSearchParams();
        
        if (searchQuery) params.append('query', searchQuery);
        if (filters.tags) params.append('tags', filters.tags);
        if (filters.issuer) params.append('issuer', filters.issuer);
        if (filters.minPrice) params.append('minPrice', filters.minPrice);
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
        if (filters.currency && filters.currency !== 'all') params.append('currency', filters.currency);
        
        params.append('page', pagination.currentPage);
        params.append('limit', 12);
        
        // Make API request
        const response = await axios.get(`/api/marketplace/certificates?${params.toString()}`);
        
        setCertificates(response.data.certificates);
        setPagination(response.data.pagination);
        
        // Update URL with search parameters
        navigate({
          pathname: location.pathname,
          search: params.toString()
        }, { replace: true });
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching certificates:', err);
        setError(err.response?.data?.message || 'Failed to fetch certificates');
        setLoading(false);
      }
    };
    
    fetchCertificates();
  }, [searchQuery, filters, pagination.currentPage, navigate, location.pathname]);
  
  // Load popular and recent listings
  useEffect(() => {
    const fetchFeaturedListings = async () => {
      try {
        // Fetch popular listings
        const popularResponse = await axios.get('/api/marketplace/popular?limit=5');
        setPopularListings(popularResponse.data);
        
        // Fetch recent listings
        const recentResponse = await axios.get('/api/marketplace/recent?limit=5');
        setRecentListings(recentResponse.data);
        
        // Fetch marketplace stats
        const statsResponse = await axios.get('/api/marketplace/stats');
        setMarketplaceStats(statsResponse.data);
      } catch (err) {
        console.error('Error fetching featured listings:', err);
      }
    };
    
    fetchFeaturedListings();
  }, []);
  
  // Handle search form submission
  const handleSearch = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };
  
  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };
  
  // Handle pagination
  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
    window.scrollTo(0, 0);
  };
  
  // Render pagination controls
  const renderPagination = () => {
    const pages = [];
    
    // Previous button
    pages.push(
      <Pagination.Prev 
        key="prev" 
        onClick={() => handlePageChange(pagination.currentPage - 1)}
        disabled={!pagination.hasPrevPage}
      />
    );
    
    // First page
    if (pagination.currentPage > 2) {
      pages.push(
        <Pagination.Item 
          key={1} 
          onClick={() => handlePageChange(1)}
        >
          1
        </Pagination.Item>
      );
      
      if (pagination.currentPage > 3) {
        pages.push(<Pagination.Ellipsis key="ellipsis1" />);
      }
    }
    
    // Current page and adjacent pages
    for (let i = Math.max(1, pagination.currentPage - 1); i <= Math.min(pagination.totalPages, pagination.currentPage + 1); i++) {
      pages.push(
        <Pagination.Item 
          key={i} 
          active={i === pagination.currentPage}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </Pagination.Item>
      );
    }
    
    // Last page
    if (pagination.currentPage < pagination.totalPages - 1) {
      if (pagination.currentPage < pagination.totalPages - 2) {
        pages.push(<Pagination.Ellipsis key="ellipsis2" />);
      }
      
      pages.push(
        <Pagination.Item 
          key={pagination.totalPages} 
          onClick={() => handlePageChange(pagination.totalPages)}
        >
          {pagination.totalPages}
        </Pagination.Item>
      );
    }
    
    // Next button
    pages.push(
      <Pagination.Next 
        key="next" 
        onClick={() => handlePageChange(pagination.currentPage + 1)}
        disabled={!pagination.hasNextPage}
      />
    );
    
    return <Pagination>{pages}</Pagination>;
  };
  
  return (
    <Container className="certificate-marketplace py-4">
      <h1 className="text-center mb-4">Certificate Marketplace</h1>
      
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="browse" title="Browse Certificates">
          <Row>
            <Col lg={3} className="mb-4">
              <Card className="filter-card">
                <Card.Header>
                  <h5 className="mb-0">Search & Filters</h5>
                </Card.Header>
                <Card.Body>
                  <Form onSubmit={handleSearch}>
                    <Form.Group className="mb-3">
                      <Form.Label>Search</Form.Label>
                      <InputGroup>
                        <Form.Control
                          type="text"
                          placeholder="Search certificates..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <Button type="submit" variant="primary">
                          <i className="fas fa-search"></i>
                        </Button>
                      </InputGroup>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Tags</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="e.g., programming, design"
                        name="tags"
                        value={filters.tags}
                        onChange={handleFilterChange}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Issuer</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Issuer name"
                        name="issuer"
                        value={filters.issuer}
                        onChange={handleFilterChange}
                      />
                    </Form.Group>
                    
                    <Row>
                      <Col>
                        <Form.Group className="mb-3">
                          <Form.Label>Min Price</Form.Label>
                          <Form.Control
                            type="number"
                            placeholder="Min"
                            name="minPrice"
                            value={filters.minPrice}
                            onChange={handleFilterChange}
                            min="0"
                          />
                        </Form.Group>
                      </Col>
                      <Col>
                        <Form.Group className="mb-3">
                          <Form.Label>Max Price</Form.Label>
                          <Form.Control
                            type="number"
                            placeholder="Max"
                            name="maxPrice"
                            value={filters.maxPrice}
                            onChange={handleFilterChange}
                            min="0"
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Currency</Form.Label>
                      <Form.Select
                        name="currency"
                        value={filters.currency}
                        onChange={handleFilterChange}
                      >
                        <option value="all">All Currencies</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                        <option value="ETH">ETH</option>
                        <option value="MATIC">MATIC</option>
                        <option value="BNB">BNB</option>
                      </Form.Select>
                    </Form.Group>
                    
                    <div className="d-grid">
                      <Button type="submit" variant="primary">
                        Apply Filters
                      </Button>
                    </div>
                    
                    <div className="d-grid mt-2">
                      <Button 
                        variant="outline-secondary" 
                        onClick={() => {
                          setSearchQuery('');
                          setFilters({
                            tags: '',
                            issuer: '',
                            minPrice: '',
                            maxPrice: '',
                            currency: 'all'
                          });
                          setPagination(prev => ({ ...prev, currentPage: 1 }));
                        }}
                      >
                        Clear Filters
                      </Button>
                    </div>
                  </Form>
                </Card.Body>
              </Card>
              
              {marketplaceStats && (
                <Card className="mt-4">
                  <Card.Header>
                    <h5 className="mb-0">Marketplace Stats</h5>
                  </Card.Header>
                  <Card.Body>
                    <div className="stat-item">
                      <span className="stat-label">Total Listings:</span>
                      <span className="stat-value">{marketplaceStats.totalListings}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Total Sales:</span>
                      <span className="stat-value">{marketplaceStats.totalSales}</span>
                    </div>
                    
                    {marketplaceStats.popularTags && marketplaceStats.popularTags.length > 0 && (
                      <div className="popular-tags mt-3">
                        <h6>Popular Tags:</h6>
                        <div>
                          {marketplaceStats.popularTags.slice(0, 5).map((tagData, index) => (
                            <span 
                              key={index} 
                              className="tag-badge"
                              onClick={() => {
                                setFilters(prev => ({ ...prev, tags: tagData.tag }));
                                setPagination(prev => ({ ...prev, currentPage: 1 }));
                              }}
                            >
                              {tagData.tag} ({tagData.count})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              )}
            </Col>
            
            <Col lg={9}>
              {error && <Alert variant="danger">{error}</Alert>}
              
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                  <p className="mt-3">Loading certificates...</p>
                </div>
              ) : (
                <>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="mb-0">
                      {searchQuery || Object.values(filters).some(v => v && v !== 'all') ? 
                        'Search Results' : 
                        'All Certificates'
                      }
                    </h5>
                    <span className="text-muted">
                      {pagination.totalCount} {pagination.totalCount === 1 ? 'certificate' : 'certificates'} found
                    </span>
                  </div>
                  
                  {certificates.length === 0 ? (
                    <Alert variant="info">
                      No certificates found matching your criteria. Try adjusting your filters.
                    </Alert>
                  ) : (
                    <>
                      {certificates.map(certificate => (
                        <CertificateMarketplaceListing 
                          key={certificate._id} 
                          certificate={certificate}
                        />
                      ))}
                      
                      {pagination.totalPages > 1 && (
                        <div className="d-flex justify-content-center mt-4">
                          {renderPagination()}
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </Col>
          </Row>
        </Tab>
        
        <Tab eventKey="featured" title="Featured Certificates">
          <Row>
            <Col md={6}>
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Popular Certificates</h5>
                </Card.Header>
                <Card.Body>
                  {popularListings.length === 0 ? (
                    <Alert variant="info">No popular certificates found.</Alert>
                  ) : (
                    popularListings.map(certificate => (
                      <CertificateMarketplaceListing 
                        key={certificate._id} 
                        certificate={certificate}
                        showActions={false}
                      />
                    ))
                  )}
                  
                  <div className="text-center mt-3">
                    <Button 
                      variant="outline-primary"
                      onClick={() => {
                        setActiveTab('browse');
                        setSearchQuery('');
                        setFilters({
                          tags: '',
                          issuer: '',
                          minPrice: '',
                          maxPrice: '',
                          currency: 'all'
                        });
                        setPagination(prev => ({ ...prev, currentPage: 1 }));
                      }}
                    >
                      View All Certificates
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={6}>
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Recently Listed</h5>
                </Card.Header>
                <Card.Body>
                  {recentListings.length === 0 ? (
                    <Alert variant="info">No recent listings found.</Alert>
                  ) : (
                    recentListings.map(certificate => (
                      <CertificateMarketplaceListing 
                        key={certificate._id} 
                        certificate={certificate}
                        showActions={false}
                      />
                    ))
                  )}
                  
                  <div className="text-center mt-3">
                    <Button 
                      variant="outline-primary"
                      onClick={() => {
                        setActiveTab('browse');
                        setSearchQuery('');
                        setFilters({
                          tags: '',
                          issuer: '',
                          minPrice: '',
                          maxPrice: '',
                          currency: 'all'
                        });
                        setPagination(prev => ({ ...prev, currentPage: 1 }));
                      }}
                    >
                      View All Certificates
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">About Certificate Marketplace</h5>
            </Card.Header>
            <Card.Body>
              <p>
                The Certificate Marketplace allows you to browse, buy, and sell blockchain-verified certificates. 
                All certificates listed here are securely stored on the blockchain, ensuring their authenticity and immutability.
              </p>
              <p>
                When you purchase a certificate, you gain ownership of a unique digital asset that verifies your skills and knowledge.
                Certificates can be transferred to others, making them valuable assets in the digital credentials ecosystem.
              </p>
              <h6>Benefits of Blockchain Certificates:</h6>
              <ul>
                <li>Tamper-proof verification of your credentials</li>
                <li>Ownership that can be proven cryptographically</li>
                <li>Transferable to other users or platforms</li>
                <li>Permanent record on the blockchain</li>
                <li>Integration with digital wallets and portfolios</li>
              </ul>
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default CertificateMarketplace;
