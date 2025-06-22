import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Tab, Tabs, Table, Modal, Form, Alert, ProgressBar } from 'react-bootstrap';
import { FaStar, FaPlay, FaCertificate, FaUsers, FaClock, FaGraduationCap, FaHeart, FaShare, FaShoppingCart, FaDownload, FaCheck, FaQuestionCircle, FaComments, FaChartLine } from 'react-icons/fa';
import './CertificateMarketplaceDetailPage.css';

const CertificateMarketplaceDetailPage = ({ certificateId }) => {
  const [certificate, setCertificate] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [inCart, setInCart] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [curriculum, setCurriculum] = useState([]);
  const [instructor, setInstructor] = useState(null);
  const [relatedCertificates, setRelatedCertificates] = useState([]);

  // Mock data for demonstration
  const mockCertificate = {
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
    image: '/api/placeholder/600/400',
    videoPreview: '/api/placeholder/video',
    description: 'Master advanced React concepts including hooks, context, performance optimization, and testing. This comprehensive course will take you from intermediate to expert level in React development.',
    longDescription: 'This advanced React development course is designed for developers who already have a solid foundation in React and want to take their skills to the next level. You\'ll learn advanced patterns, performance optimization techniques, testing strategies, and how to build scalable React applications. The course includes hands-on projects, real-world examples, and best practices used by top tech companies.',
    skills: ['React', 'Redux', 'Testing', 'Performance', 'Hooks', 'Context API', 'TypeScript', 'Next.js'],
    enrolledCount: 15420,
    completionRate: 89,
    certificateType: 'Professional',
    accredited: true,
    featured: true,
    discount: 25,
    language: 'English',
    subtitles: ['English', 'Spanish', 'French'],
    lastUpdated: '2024-01-15',
    requirements: [
      'Solid understanding of JavaScript ES6+',
      'Basic React knowledge (components, props, state)',
      'Familiarity with HTML and CSS',
      'Node.js and npm installed'
    ],
    whatYouWillLearn: [
      'Advanced React patterns and best practices',
      'Performance optimization techniques',
      'Testing React applications with Jest and React Testing Library',
      'State management with Redux and Context API',
      'Building scalable React applications',
      'TypeScript integration with React',
      'Server-side rendering with Next.js',
      'Deployment and CI/CD for React apps'
    ],
    targetAudience: [
      'React developers looking to advance their skills',
      'Frontend developers wanting to specialize in React',
      'Full-stack developers working with React',
      'Software engineers preparing for senior roles'
    ]
  };

  const mockInstructor = {
    id: 'inst-001',
    name: 'Jane Smith',
    title: 'Senior React Developer',
    company: 'Tech Giants Inc.',
    avatar: '/api/placeholder/100/100',
    bio: 'Jane is a senior React developer with over 8 years of experience building large-scale web applications. She has worked at top tech companies and contributed to several open-source React projects.',
    rating: 4.9,
    studentsCount: 45000,
    coursesCount: 12,
    experience: '8+ years',
    expertise: ['React', 'JavaScript', 'TypeScript', 'Node.js']
  };

  const mockCurriculum = [
    {
      id: 'module-1',
      title: 'Advanced React Patterns',
      duration: '8 hours',
      lessons: [
        { id: 'lesson-1', title: 'Higher-Order Components', duration: '45 min', type: 'video', preview: true },
        { id: 'lesson-2', title: 'Render Props Pattern', duration: '35 min', type: 'video', preview: false },
        { id: 'lesson-3', title: 'Compound Components', duration: '40 min', type: 'video', preview: false },
        { id: 'lesson-4', title: 'Custom Hooks Deep Dive', duration: '50 min', type: 'video', preview: true },
        { id: 'lesson-5', title: 'Practice Exercise', duration: '30 min', type: 'exercise', preview: false }
      ]
    },
    {
      id: 'module-2',
      title: 'Performance Optimization',
      duration: '10 hours',
      lessons: [
        { id: 'lesson-6', title: 'React.memo and useMemo', duration: '40 min', type: 'video', preview: false },
        { id: 'lesson-7', title: 'useCallback and Performance', duration: '35 min', type: 'video', preview: false },
        { id: 'lesson-8', title: 'Code Splitting and Lazy Loading', duration: '45 min', type: 'video', preview: true },
        { id: 'lesson-9', title: 'Bundle Analysis', duration: '30 min', type: 'video', preview: false },
        { id: 'lesson-10', title: 'Performance Project', duration: '2 hours', type: 'project', preview: false }
      ]
    },
    {
      id: 'module-3',
      title: 'Testing React Applications',
      duration: '12 hours',
      lessons: [
        { id: 'lesson-11', title: 'Jest Fundamentals', duration: '40 min', type: 'video', preview: false },
        { id: 'lesson-12', title: 'React Testing Library', duration: '50 min', type: 'video', preview: false },
        { id: 'lesson-13', title: 'Testing Hooks', duration: '35 min', type: 'video', preview: false },
        { id: 'lesson-14', title: 'Integration Testing', duration: '45 min', type: 'video', preview: false },
        { id: 'lesson-15', title: 'Testing Project', duration: '3 hours', type: 'project', preview: false }
      ]
    },
    {
      id: 'module-4',
      title: 'Advanced State Management',
      duration: '10 hours',
      lessons: [
        { id: 'lesson-16', title: 'Redux Toolkit', duration: '45 min', type: 'video', preview: false },
        { id: 'lesson-17', title: 'Context API Best Practices', duration: '40 min', type: 'video', preview: false },
        { id: 'lesson-18', title: 'Zustand and Alternative Solutions', duration: '35 min', type: 'video', preview: false },
        { id: 'lesson-19', title: 'State Management Project', duration: '2 hours', type: 'project', preview: false }
      ]
    }
  ];

  const mockReviews = [
    {
      id: 'review-1',
      user: 'John Doe',
      avatar: '/api/placeholder/50/50',
      rating: 5,
      date: '2024-01-10',
      comment: 'Excellent course! The instructor explains complex concepts very clearly. The hands-on projects really helped me understand advanced React patterns.',
      helpful: 45,
      verified: true
    },
    {
      id: 'review-2',
      user: 'Sarah Wilson',
      avatar: '/api/placeholder/50/50',
      rating: 4,
      date: '2024-01-08',
      comment: 'Great content and well-structured curriculum. Some sections could be more detailed, but overall very valuable for advancing React skills.',
      helpful: 32,
      verified: true
    },
    {
      id: 'review-3',
      user: 'Mike Johnson',
      avatar: '/api/placeholder/50/50',
      rating: 5,
      date: '2024-01-05',
      comment: 'This course took my React skills to the next level. The performance optimization section was particularly valuable for my work projects.',
      helpful: 28,
      verified: false
    }
  ];

  const mockRelatedCertificates = [
    {
      id: 'cert-002',
      title: 'React Native Mobile Development',
      provider: 'Tech Academy',
      price: 249,
      rating: 4.7,
      image: '/api/placeholder/200/150'
    },
    {
      id: 'cert-003',
      title: 'Node.js Backend Development',
      provider: 'Backend Masters',
      price: 199,
      rating: 4.6,
      image: '/api/placeholder/200/150'
    },
    {
      id: 'cert-004',
      title: 'TypeScript Fundamentals',
      provider: 'Type Academy',
      price: 149,
      rating: 4.8,
      image: '/api/placeholder/200/150'
    }
  ];

  useEffect(() => {
    // Simulate API call
    setCertificate(mockCertificate);
    setInstructor(mockInstructor);
    setCurriculum(mockCurriculum);
    setReviews(mockReviews);
    setRelatedCertificates(mockRelatedCertificates);

    // Check if certificate is in favorites
    const favorites = JSON.parse(localStorage.getItem('certificateFavorites') || '[]');
    setIsFavorite(favorites.includes(certificateId));

    // Check if certificate is in cart
    const cart = JSON.parse(localStorage.getItem('certificateCart') || '[]');
    setInCart(cart.some(item => item.id === certificateId));
  }, [certificateId]);

  const toggleFavorite = () => {
    const favorites = JSON.parse(localStorage.getItem('certificateFavorites') || '[]');
    const newFavorites = isFavorite
      ? favorites.filter(id => id !== certificateId)
      : [...favorites, certificateId];
    
    localStorage.setItem('certificateFavorites', JSON.stringify(newFavorites));
    setIsFavorite(!isFavorite);
  };

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('certificateCart') || '[]');
    if (!cart.some(item => item.id === certificate.id)) {
      const newCart = [...cart, certificate];
      localStorage.setItem('certificateCart', JSON.stringify(newCart));
      setInCart(true);
    }
  };

  const removeFromCart = () => {
    const cart = JSON.parse(localStorage.getItem('certificateCart') || '[]');
    const newCart = cart.filter(item => item.id !== certificate.id);
    localStorage.setItem('certificateCart', JSON.stringify(newCart));
    setInCart(false);
  };

  const submitReview = () => {
    const review = {
      id: `review-${Date.now()}`,
      user: 'Current User',
      avatar: '/api/placeholder/50/50',
      rating: newReview.rating,
      date: new Date().toISOString().split('T')[0],
      comment: newReview.comment,
      helpful: 0,
      verified: true
    };
    
    setReviews([review, ...reviews]);
    setNewReview({ rating: 5, comment: '' });
    setShowReviewModal(false);
  };

  const renderStars = (rating, size = 16) => {
    return Array.from({ length: 5 }, (_, index) => (
      <FaStar
        key={index}
        className={index < Math.floor(rating) ? 'text-warning' : 'text-muted'}
        size={size}
      />
    ));
  };

  const getLessonIcon = (type) => {
    switch (type) {
      case 'video': return <FaPlay className="text-primary" />;
      case 'exercise': return <FaQuestionCircle className="text-info" />;
      case 'project': return <FaChartLine className="text-success" />;
      default: return <FaPlay className="text-primary" />;
    }
  };

  if (!certificate) {
    return <div className="text-center p-5">Loading...</div>;
  }

  return (
    <Container fluid className="certificate-detail-page">
      {/* Header Section */}
      <Row className="mb-4">
        <Col lg={8}>
          <div className="certificate-header">
            <div className="d-flex align-items-start mb-3">
              <div className="me-3">
                <Badge bg="primary" className="me-2">{certificate.category}</Badge>
                <Badge bg="warning">{certificate.level}</Badge>
                {certificate.accredited && (
                  <Badge bg="success" className="ms-2">Accredited</Badge>
                )}
              </div>
            </div>
            
            <h1 className="certificate-title">{certificate.title}</h1>
            <p className="certificate-subtitle text-muted">{certificate.provider}</p>
            
            <div className="d-flex align-items-center mb-3">
              <div className="me-3">{renderStars(certificate.rating, 18)}</div>
              <span className="me-3">{certificate.rating} ({certificate.reviewCount} reviews)</span>
              <span className="text-muted">|</span>
              <span className="ms-3"><FaUsers className="me-1" />{certificate.enrolledCount.toLocaleString()} students</span>
            </div>
            
            <p className="certificate-description">{certificate.description}</p>
            
            <div className="certificate-meta d-flex flex-wrap gap-3 mb-3">
              <span><FaClock className="me-1" />{certificate.duration}</span>
              <span><FaGraduationCap className="me-1" />{certificate.completionRate}% completion rate</span>
              <span><FaCertificate className="me-1" />{certificate.certificateType} Certificate</span>
            </div>
            
            <div className="certificate-actions d-flex gap-2">
              <Button
                variant={isFavorite ? 'danger' : 'outline-secondary'}
                onClick={toggleFavorite}
              >
                <FaHeart className="me-1" />
                {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
              </Button>
              <Button variant="outline-secondary">
                <FaShare className="me-1" />Share
              </Button>
            </div>
          </div>
        </Col>
        
        <Col lg={4}>
          <Card className="certificate-purchase-card sticky-top">
            <div className="video-preview">
              <img src={certificate.image} alt={certificate.title} className="img-fluid" />
              <div className="play-overlay" onClick={() => setShowPreview(true)}>
                <FaPlay size={40} className="text-white" />
              </div>
            </div>
            
            <Card.Body>
              <div className="price-section mb-3">
                <span className="current-price h3 text-primary">${certificate.price}</span>
                {certificate.originalPrice > certificate.price && (
                  <>
                    <span className="original-price text-muted text-decoration-line-through ms-2">
                      ${certificate.originalPrice}
                    </span>
                    <Badge bg="danger" className="ms-2">{certificate.discount}% OFF</Badge>
                  </>
                )}
              </div>
              
              <div className="d-grid gap-2 mb-3">
                {inCart ? (
                  <Button variant="success" onClick={removeFromCart}>
                    <FaCheck className="me-2" />In Cart
                  </Button>
                ) : (
                  <Button variant="primary" onClick={addToCart}>
                    <FaShoppingCart className="me-2" />Add to Cart
                  </Button>
                )}
                <Button variant="outline-primary" onClick={() => setShowEnrollModal(true)}>
                  Enroll Now
                </Button>
              </div>
              
              <div className="certificate-includes">
                <h6>This certificate includes:</h6>
                <ul className="list-unstyled">
                  <li><FaCheck className="text-success me-2" />{certificate.duration} of content</li>
                  <li><FaCheck className="text-success me-2" />Lifetime access</li>
                  <li><FaCheck className="text-success me-2" />Certificate of completion</li>
                  <li><FaCheck className="text-success me-2" />Mobile and desktop access</li>
                  <li><FaCheck className="text-success me-2" />Downloadable resources</li>
                </ul>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Content Tabs */}
      <Row>
        <Col>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-4"
          >
            <Tab eventKey="overview" title="Overview">
              <Row>
                <Col lg={8}>
                  <Card className="mb-4">
                    <Card.Header>
                      <h5>What you'll learn</h5>
                    </Card.Header>
                    <Card.Body>
                      <Row>
                        {certificate.whatYouWillLearn.map((item, index) => (
                          <Col md={6} key={index} className="mb-2">
                            <div className="d-flex align-items-start">
                              <FaCheck className="text-success me-2 mt-1" size={12} />
                              <span>{item}</span>
                            </div>
                          </Col>
                        ))}
                      </Row>
                    </Card.Body>
                  </Card>
                  
                  <Card className="mb-4">
                    <Card.Header>
                      <h5>Course Description</h5>
                    </Card.Header>
                    <Card.Body>
                      <p>{certificate.longDescription}</p>
                    </Card.Body>
                  </Card>
                  
                  <Card className="mb-4">
                    <Card.Header>
                      <h5>Requirements</h5>
                    </Card.Header>
                    <Card.Body>
                      <ul>
                        {certificate.requirements.map((req, index) => (
                          <li key={index}>{req}</li>
                        ))}
                      </ul>
                    </Card.Body>
                  </Card>
                  
                  <Card>
                    <Card.Header>
                      <h5>Target Audience</h5>
                    </Card.Header>
                    <Card.Body>
                      <ul>
                        {certificate.targetAudience.map((audience, index) => (
                          <li key={index}>{audience}</li>
                        ))}
                      </ul>
                    </Card.Body>
                  </Card>
                </Col>
                
                <Col lg={4}>
                  <Card className="mb-4">
                    <Card.Header>
                      <h6>Skills you'll gain</h6>
                    </Card.Header>
                    <Card.Body>
                      <div className="skills-container">
                        {certificate.skills.map((skill, index) => (
                          <Badge key={index} bg="secondary" className="me-2 mb-2">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </Card.Body>
                  </Card>
                  
                  <Card>
                    <Card.Header>
                      <h6>Certificate Details</h6>
                    </Card.Header>
                    <Card.Body>
                      <Table borderless size="sm">
                        <tbody>
                          <tr>
                            <td><strong>Language:</strong></td>
                            <td>{certificate.language}</td>
                          </tr>
                          <tr>
                            <td><strong>Subtitles:</strong></td>
                            <td>{certificate.subtitles.join(', ')}</td>
                          </tr>
                          <tr>
                            <td><strong>Last Updated:</strong></td>
                            <td>{new Date(certificate.lastUpdated).toLocaleDateString()}</td>
                          </tr>
                          <tr>
                            <td><strong>Certificate Type:</strong></td>
                            <td>{certificate.certificateType}</td>
                          </tr>
                        </tbody>
                      </Table>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </Tab>
            
            <Tab eventKey="curriculum" title="Curriculum">
              <div className="curriculum-section">
                {curriculum.map((module, moduleIndex) => (
                  <Card key={module.id} className="mb-3">
                    <Card.Header>
                      <div className="d-flex justify-content-between align-items-center">
                        <h6 className="mb-0">{module.title}</h6>
                        <Badge bg="secondary">{module.duration}</Badge>
                      </div>
                    </Card.Header>
                    <Card.Body>
                      {module.lessons.map((lesson, lessonIndex) => (
                        <div key={lesson.id} className="lesson-item d-flex justify-content-between align-items-center py-2">
                          <div className="d-flex align-items-center">
                            {getLessonIcon(lesson.type)}
                            <span className="ms-2">{lesson.title}</span>
                            {lesson.preview && (
                              <Badge bg="info" className="ms-2">Preview</Badge>
                            )}
                          </div>
                          <span className="text-muted">{lesson.duration}</span>
                        </div>
                      ))}
                    </Card.Body>
                  </Card>
                ))}
              </div>
            </Tab>
            
            <Tab eventKey="instructor" title="Instructor">
              {instructor && (
                <Card>
                  <Card.Body>
                    <Row>
                      <Col md={3}>
                        <img 
                          src={instructor.avatar} 
                          alt={instructor.name}
                          className="instructor-avatar img-fluid rounded-circle mb-3"
                        />
                      </Col>
                      <Col md={9}>
                        <h4>{instructor.name}</h4>
                        <p className="text-muted">{instructor.title} at {instructor.company}</p>
                        
                        <div className="instructor-stats mb-3">
                          <Row>
                            <Col sm={6}>
                              <div className="stat-item">
                                <FaStar className="text-warning me-1" />
                                <strong>{instructor.rating}</strong> Instructor Rating
                              </div>
                            </Col>
                            <Col sm={6}>
                              <div className="stat-item">
                                <FaUsers className="text-primary me-1" />
                                <strong>{instructor.studentsCount.toLocaleString()}</strong> Students
                              </div>
                            </Col>
                            <Col sm={6}>
                              <div className="stat-item">
                                <FaCertificate className="text-success me-1" />
                                <strong>{instructor.coursesCount}</strong> Courses
                              </div>
                            </Col>
                            <Col sm={6}>
                              <div className="stat-item">
                                <FaClock className="text-info me-1" />
                                <strong>{instructor.experience}</strong> Experience
                              </div>
                            </Col>
                          </Row>
                        </div>
                        
                        <p>{instructor.bio}</p>
                        
                        <div className="instructor-expertise">
                          <h6>Expertise:</h6>
                          {instructor.expertise.map((skill, index) => (
                            <Badge key={index} bg="primary" className="me-2 mb-2">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              )}
            </Tab>
            
            <Tab eventKey="reviews" title={`Reviews (${reviews.length})`}>
              <div className="reviews-section">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5>Student Reviews</h5>
                  <Button variant="primary" onClick={() => setShowReviewModal(true)}>
                    <FaComments className="me-2" />Write a Review
                  </Button>
                </div>
                
                {reviews.map(review => (
                  <Card key={review.id} className="mb-3">
                    <Card.Body>
                      <div className="d-flex align-items-start">
                        <img 
                          src={review.avatar} 
                          alt={review.user}
                          className="review-avatar rounded-circle me-3"
                        />
                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div>
                              <h6 className="mb-1">
                                {review.user}
                                {review.verified && (
                                  <Badge bg="success" className="ms-2">Verified</Badge>
                                )}
                              </h6>
                              <div className="d-flex align-items-center">
                                {renderStars(review.rating, 14)}
                                <span className="ms-2 text-muted small">{review.date}</span>
                              </div>
                            </div>
                          </div>
                          <p className="mb-2">{review.comment}</p>
                          <div className="review-actions">
                            <Button variant="outline-secondary" size="sm">
                              Helpful ({review.helpful})
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                ))}
              </div>
            </Tab>
          </Tabs>
        </Col>
      </Row>

      {/* Related Certificates */}
      <Row className="mt-5">
        <Col>
          <h4 className="mb-4">Related Certificates</h4>
          <Row>
            {relatedCertificates.map(cert => (
              <Col key={cert.id} md={4} className="mb-3">
                <Card className="h-100">
                  <img src={cert.image} alt={cert.title} className="card-img-top" />
                  <Card.Body>
                    <h6 className="card-title">{cert.title}</h6>
                    <p className="text-muted small">{cert.provider}</p>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="h6 text-primary">${cert.price}</span>
                      <div className="d-flex align-items-center">
                        {renderStars(cert.rating, 12)}
                        <span className="ms-1 small">{cert.rating}</span>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Col>
      </Row>

      {/* Modals */}
      <Modal show={showEnrollModal} onHide={() => setShowEnrollModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Enroll in Certificate</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info">
            You are about to enroll in <strong>{certificate.title}</strong> for <strong>${certificate.price}</strong>.
          </Alert>
          <p>This certificate includes:</p>
          <ul>
            <li>Lifetime access to course materials</li>
            <li>Certificate of completion</li>
            <li>Access to instructor support</li>
            <li>Mobile and desktop access</li>
          </ul>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEnrollModal(false)}>
            Cancel
          </Button>
          <Button variant="primary">
            Proceed to Payment
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showReviewModal} onHide={() => setShowReviewModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Write a Review</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Rating</Form.Label>
              <div className="rating-input">
                {[1, 2, 3, 4, 5].map(star => (
                  <FaStar
                    key={star}
                    className={star <= newReview.rating ? 'text-warning' : 'text-muted'}
                    size={24}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setNewReview({ ...newReview, rating: star })}
                  />
                ))}
              </div>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Comment</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                placeholder="Share your experience with this certificate..."
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReviewModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submitReview}>
            Submit Review
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default CertificateMarketplaceDetailPage;