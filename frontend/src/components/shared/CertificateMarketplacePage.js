import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge, Modal, Pagination, InputGroup, Dropdown } from 'react-bootstrap';
import { FaSearch, FaStar, FaFilter, FaSort, FaEye, FaShoppingCart, FaCertificate, FaGraduationCap, FaUsers, FaClock, FaTag, FaHeart, FaShare } from 'react-icons/fa';
import './CertificateMarketplacePage.css';

const CertificateMarketplacePage = () => {
  const [certificates, setCertificates] = useState([]);
  const [filteredCertificates, setFilteredCertificates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProvider, setSelectedProvider] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [cart, setCart] = useState([]);
  const itemsPerPage = 12;

  // Mock data for certificates
  const mockCertificates = [
    {
      id: 'cert-001',
      title: 'Advanced React Development',
      provider: 'Tech Academy',
      category: 'Web Development',
      price: 299,
      originalPrice: 399,
      rating: 4.8,
      reviewCount: 1250,
      duration: '40 hours',
      level: 'Advanced',
      image: '/api/placeholder/300/200',
      description: 'Master advanced React concepts including hooks, context, performance optimization, and testing.',
      skills: ['React', 'Redux', 'Testing', 'Performance'],
      enrolledCount: 15420,
      completionRate: 89,
      certificateType: 'Professional',
      accredited: true,
      featured: true,
      discount: 25
    },
    {
      id: 'cert-002',
      title: 'Data Science Fundamentals',
      provider: 'Data Institute',
      category: 'Data Science',
      price: 199,
      originalPrice: 249,
      rating: 4.6,
      reviewCount: 890,
      duration: '30 hours',
      level: 'Beginner',
      image: '/api/placeholder/300/200',
      description: 'Learn the fundamentals of data science including Python, statistics, and machine learning.',
      skills: ['Python', 'Statistics', 'Machine Learning', 'Pandas'],
      enrolledCount: 8750,
      completionRate: 92,
      certificateType: 'Academic',
      accredited: true,
      featured: false,
      discount: 20
    },
    {
      id: 'cert-003',
      title: 'Digital Marketing Mastery',
      provider: 'Marketing Pro',
      category: 'Marketing',
      price: 149,
      originalPrice: 199,
      rating: 4.7,
      reviewCount: 2100,
      duration: '25 hours',
      level: 'Intermediate',
      image: '/api/placeholder/300/200',
      description: 'Comprehensive digital marketing course covering SEO, social media, and analytics.',
      skills: ['SEO', 'Social Media', 'Analytics', 'Content Marketing'],
      enrolledCount: 12300,
      completionRate: 85,
      certificateType: 'Professional',
      accredited: false,
      featured: true,
      discount: 25
    },
    {
      id: 'cert-004',
      title: 'Cloud Architecture AWS',
      provider: 'Cloud Masters',
      category: 'Cloud Computing',
      price: 399,
      originalPrice: 499,
      rating: 4.9,
      reviewCount: 750,
      duration: '60 hours',
      level: 'Advanced',
      image: '/api/placeholder/300/200',
      description: 'Become an AWS certified cloud architect with hands-on projects and real-world scenarios.',
      skills: ['AWS', 'Cloud Architecture', 'DevOps', 'Security'],
      enrolledCount: 5200,
      completionRate: 78,
      certificateType: 'Industry',
      accredited: true,
      featured: false,
      discount: 20
    },
    {
      id: 'cert-005',
      title: 'UX/UI Design Principles',
      provider: 'Design Hub',
      category: 'Design',
      price: 179,
      originalPrice: 229,
      rating: 4.5,
      reviewCount: 1680,
      duration: '35 hours',
      level: 'Intermediate',
      image: '/api/placeholder/300/200',
      description: 'Learn modern UX/UI design principles and create stunning user experiences.',
      skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems'],
      enrolledCount: 9800,
      completionRate: 91,
      certificateType: 'Creative',
      accredited: false,
      featured: true,
      discount: 22
    },
    {
      id: 'cert-006',
      title: 'Cybersecurity Essentials',
      provider: 'Security Institute',
      category: 'Cybersecurity',
      price: 349,
      originalPrice: 449,
      rating: 4.8,
      reviewCount: 920,
      duration: '45 hours',
      level: 'Intermediate',
      image: '/api/placeholder/300/200',
      description: 'Comprehensive cybersecurity training covering threat detection and prevention.',
      skills: ['Network Security', 'Ethical Hacking', 'Risk Assessment', 'Compliance'],
      enrolledCount: 6400,
      completionRate: 87,
      certificateType: 'Professional',
      accredited: true,
      featured: false,
      discount: 22
    }
  ];

  const categories = ['all', 'Web Development', 'Data Science', 'Marketing', 'Cloud Computing', 'Design', 'Cybersecurity'];
  const providers = ['all', 'Tech Academy', 'Data Institute', 'Marketing Pro', 'Cloud Masters', 'Design Hub', 'Security Institute'];
  const priceRanges = [
    { value: 'all', label: 'All Prices' },
    { value: '0-100', label: 'Under $100' },
    { value: '100-200', label: '$100 - $200' },
    { value: '200-300', label: '$200 - $300' },
    { value: '300+', label: '$300+' }
  ];

  useEffect(() => {
    setCertificates(mockCertificates);
    setFilteredCertificates(mockCertificates);
    
    // Load favorites from localStorage
    const savedFavorites = localStorage.getItem('certificateFavorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
    
    // Load cart from localStorage
    const savedCart = localStorage.getItem('certificateCart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  useEffect(() => {
    let filtered = certificates;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(cert => 
        cert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(cert => cert.category === selectedCategory);
    }

    // Provider filter
    if (selectedProvider !== 'all') {
      filtered = filtered.filter(cert => cert.provider === selectedProvider);
    }

    // Price range filter
    if (priceRange !== 'all') {
      const [min, max] = priceRange.split('-').map(p => p.replace('+', ''));
      filtered = filtered.filter(cert => {
        if (priceRange === '300+') return cert.price >= 300;
        return cert.price >= parseInt(min) && cert.price <= parseInt(max);
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'popularity':
        default:
          return b.enrolledCount - a.enrolledCount;
      }
    });

    setFilteredCertificates(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedProvider, priceRange, sortBy, certificates]);

  const toggleFavorite = (certId) => {
    const newFavorites = favorites.includes(certId)
      ? favorites.filter(id => id !== certId)
      : [...favorites, certId];
    
    setFavorites(newFavorites);
    localStorage.setItem('certificateFavorites', JSON.stringify(newFavorites));
  };

  const addToCart = (cert) => {
    if (!cart.find(item => item.id === cert.id)) {
      const newCart = [...cart, cert];
      setCart(newCart);
      localStorage.setItem('certificateCart', JSON.stringify(newCart));
    }
  };

  const removeFromCart = (certId) => {
    const newCart = cart.filter(item => item.id !== certId);
    setCart(newCart);
    localStorage.setItem('certificateCart', JSON.stringify(newCart));
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedProvider('all');
    setPriceRange('all');
    setSortBy('popularity');
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCertificates = filteredCertificates.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCertificates.length / itemsPerPage);

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <FaStar
        key={index}
        className={index < Math.floor(rating) ? 'text-warning' : 'text-muted'}
        size={14}
      />
    ));
  };

  const getLevelBadgeVariant = (level) => {
    switch (level) {
      case 'Beginner': return 'success';
      case 'Intermediate': return 'warning';
      case 'Advanced': return 'danger';
      default: return 'secondary';
    }
  };

  return (
    <Container fluid className="certificate-marketplace">
      <Row className="mb-4">
        <Col>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div className="d-flex align-items-center">
              <FaCertificate className="me-2 text-primary" size={28} />
              <h2 className="mb-0">Certificate Marketplace</h2>
            </div>
            <div className="d-flex align-items-center gap-2">
              <Badge bg="info">{filteredCertificates.length} Certificates</Badge>
              <Badge bg="primary">{cart.length} in Cart</Badge>
            </div>
          </div>
          <p className="text-muted">Discover and purchase professional certificates to advance your career.</p>
        </Col>
      </Row>

      {/* Search and Filters */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Body>
              <Row className="align-items-end">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Search Certificates</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type="text"
                        placeholder="Search by title, provider, or skills..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                      <Button variant="outline-secondary">
                        <FaSearch />
                      </Button>
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group>
                    <Form.Label>Category</Form.Label>
                    <Form.Select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                      {categories.map(category => (
                        <option key={category} value={category}>
                          {category === 'all' ? 'All Categories' : category}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group>
                    <Form.Label>Provider</Form.Label>
                    <Form.Select
                      value={selectedProvider}
                      onChange={(e) => setSelectedProvider(e.target.value)}
                    >
                      {providers.map(provider => (
                        <option key={provider} value={provider}>
                          {provider === 'all' ? 'All Providers' : provider}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group>
                    <Form.Label>Price Range</Form.Label>
                    <Form.Select
                      value={priceRange}
                      onChange={(e) => setPriceRange(e.target.value)}
                    >
                      {priceRanges.map(range => (
                        <option key={range.value} value={range.value}>
                          {range.label}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <div className="d-flex gap-2">
                    <Dropdown>
                      <Dropdown.Toggle variant="outline-primary" size="sm">
                        <FaSort className="me-1" />Sort
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={() => setSortBy('popularity')}>Most Popular</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('rating')}>Highest Rated</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('price-low')}>Price: Low to High</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('price-high')}>Price: High to Low</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('newest')}>Newest</Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                    <Button variant="outline-secondary" size="sm" onClick={clearFilters}>
                      Clear
                    </Button>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Certificate Grid */}
      <Row>
        {currentCertificates.map(cert => (
          <Col key={cert.id} lg={4} md={6} className="mb-4">
            <Card className="certificate-card h-100">
              {cert.featured && (
                <div className="featured-badge">
                  <Badge bg="warning">Featured</Badge>
                </div>
              )}
              {cert.discount > 0 && (
                <div className="discount-badge">
                  <Badge bg="danger">{cert.discount}% OFF</Badge>
                </div>
              )}
              
              <div className="certificate-image">
                <img src={cert.image} alt={cert.title} className="card-img-top" />
                <div className="image-overlay">
                  <Button
                    variant="light"
                    size="sm"
                    className="me-2"
                    onClick={() => {
                      setSelectedCertificate(cert);
                      setShowDetails(true);
                    }}
                  >
                    <FaEye className="me-1" />View
                  </Button>
                  <Button
                    variant={favorites.includes(cert.id) ? 'danger' : 'light'}
                    size="sm"
                    onClick={() => toggleFavorite(cert.id)}
                  >
                    <FaHeart />
                  </Button>
                </div>
              </div>
              
              <Card.Body className="d-flex flex-column">
                <div className="mb-2">
                  <Badge bg={getLevelBadgeVariant(cert.level)} className="me-2">
                    {cert.level}
                  </Badge>
                  {cert.accredited && (
                    <Badge bg="success">Accredited</Badge>
                  )}
                </div>
                
                <h6 className="card-title">{cert.title}</h6>
                <p className="text-muted small mb-2">{cert.provider}</p>
                
                <div className="d-flex align-items-center mb-2">
                  <div className="me-2">{renderStars(cert.rating)}</div>
                  <span className="small text-muted">
                    {cert.rating} ({cert.reviewCount} reviews)
                  </span>
                </div>
                
                <div className="certificate-stats mb-3">
                  <div className="d-flex justify-content-between small text-muted">
                    <span><FaUsers className="me-1" />{cert.enrolledCount.toLocaleString()}</span>
                    <span><FaClock className="me-1" />{cert.duration}</span>
                    <span><FaGraduationCap className="me-1" />{cert.completionRate}%</span>
                  </div>
                </div>
                
                <div className="skills-tags mb-3">
                  {cert.skills.slice(0, 3).map((skill, index) => (
                    <Badge key={index} bg="light" text="dark" className="me-1 mb-1">
                      {skill}
                    </Badge>
                  ))}
                  {cert.skills.length > 3 && (
                    <Badge bg="light" text="dark">+{cert.skills.length - 3}</Badge>
                  )}
                </div>
                
                <div className="mt-auto">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div>
                      <span className="h5 text-primary mb-0">${cert.price}</span>
                      {cert.originalPrice > cert.price && (
                        <span className="text-muted text-decoration-line-through ms-2">
                          ${cert.originalPrice}
                        </span>
                      )}
                    </div>
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={() => {}}
                    >
                      <FaShare />
                    </Button>
                  </div>
                  
                  <div className="d-grid">
                    {cart.find(item => item.id === cert.id) ? (
                      <Button
                        variant="success"
                        onClick={() => removeFromCart(cert.id)}
                      >
                        <FaShoppingCart className="me-2" />In Cart
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        onClick={() => addToCart(cert)}
                      >
                        <FaShoppingCart className="me-2" />Add to Cart
                      </Button>
                    )}
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Pagination */}
      {totalPages > 1 && (
        <Row className="mt-4">
          <Col className="d-flex justify-content-center">
            <Pagination>
              <Pagination.First 
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
              />
              <Pagination.Prev 
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
              />
              
              {Array.from({ length: Math.min(5, totalPages) }, (_, index) => {
                const pageNumber = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + index;
                return (
                  <Pagination.Item
                    key={pageNumber}
                    active={pageNumber === currentPage}
                    onClick={() => setCurrentPage(pageNumber)}
                  >
                    {pageNumber}
                  </Pagination.Item>
                );
              })}
              
              <Pagination.Next 
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              />
              <Pagination.Last 
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
              />
            </Pagination>
          </Col>
        </Row>
      )}

      {/* Certificate Details Modal */}
      <Modal show={showDetails} onHide={() => setShowDetails(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{selectedCertificate?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCertificate && (
            <div>
              <Row>
                <Col md={6}>
                  <img 
                    src={selectedCertificate.image} 
                    alt={selectedCertificate.title}
                    className="img-fluid rounded mb-3"
                  />
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <Badge bg={getLevelBadgeVariant(selectedCertificate.level)} className="me-2">
                      {selectedCertificate.level}
                    </Badge>
                    {selectedCertificate.accredited && (
                      <Badge bg="success">Accredited</Badge>
                    )}
                  </div>
                  
                  <p className="text-muted">{selectedCertificate.provider}</p>
                  
                  <div className="d-flex align-items-center mb-3">
                    <div className="me-2">{renderStars(selectedCertificate.rating)}</div>
                    <span>{selectedCertificate.rating} ({selectedCertificate.reviewCount} reviews)</span>
                  </div>
                  
                  <div className="mb-3">
                    <span className="h4 text-primary">${selectedCertificate.price}</span>
                    {selectedCertificate.originalPrice > selectedCertificate.price && (
                      <span className="text-muted text-decoration-line-through ms-2">
                        ${selectedCertificate.originalPrice}
                      </span>
                    )}
                  </div>
                  
                  <div className="certificate-stats mb-3">
                    <Row>
                      <Col><FaUsers className="me-1" />{selectedCertificate.enrolledCount.toLocaleString()} enrolled</Col>
                      <Col><FaClock className="me-1" />{selectedCertificate.duration}</Col>
                    </Row>
                    <Row>
                      <Col><FaGraduationCap className="me-1" />{selectedCertificate.completionRate}% completion</Col>
                      <Col><FaTag className="me-1" />{selectedCertificate.certificateType}</Col>
                    </Row>
                  </div>
                </Col>
              </Row>
              
              <hr />
              
              <h6>Description</h6>
              <p>{selectedCertificate.description}</p>
              
              <h6>Skills You'll Learn</h6>
              <div className="mb-3">
                {selectedCertificate.skills.map((skill, index) => (
                  <Badge key={index} bg="secondary" className="me-2 mb-2">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetails(false)}>
            Close
          </Button>
          <Button 
            variant="primary"
            onClick={() => {
              addToCart(selectedCertificate);
              setShowDetails(false);
            }}
          >
            <FaShoppingCart className="me-2" />Add to Cart
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default CertificateMarketplacePage;