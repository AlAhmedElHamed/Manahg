import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Button, Badge, 
  Alert, Spinner, Modal, Tabs, Tab
} from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import api from '../../utils/api';
import './Portfolio.css';

/**
 * PublicPortfolio Component
 * 
 * Displays a public view of a user's portfolio
 */
const PublicPortfolio = () => {
  const { identifier } = useParams();
  
  // State for portfolio
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for viewing item details
  const [selectedItem, setSelectedItem] = useState(null);
  const [showItemModal, setShowItemModal] = useState(false);
  
  // Fetch portfolio data
  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await api.get(`/portfolios/${identifier}`);
        setPortfolio(response.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching portfolio:', err);
        setError('Portfolio not found or is private');
        setLoading(false);
      }
    };
    
    fetchPortfolio();
  }, [identifier]);
  
  // Handle view item details
  const handleViewItem = (item) => {
    setSelectedItem(item);
    setShowItemModal(true);
  };
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading portfolio...</p>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <Link to="/" className="btn btn-outline-primary">
            Go Home
          </Link>
        </Alert>
      </Container>
    );
  }
  
  if (!portfolio) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <Alert.Heading>Portfolio Not Found</Alert.Heading>
          <p>The portfolio you are looking for does not exist or is private.</p>
          <Link to="/" className="btn btn-outline-primary">
            Go Home
          </Link>
        </Alert>
      </Container>
    );
  }
  
  // Filter featured items
  const featuredItems = portfolio.items.filter(item => item.featured && item.visibility === 'public');
  
  // Filter items by type
  const projectItems = portfolio.items.filter(item => item.type === 'project' && item.visibility === 'public');
  const assignmentItems = portfolio.items.filter(item => item.type === 'assignment' && item.visibility === 'public');
  const certificateItems = portfolio.items.filter(item => item.type === 'certificate' && item.visibility === 'public');
  const badgeItems = portfolio.items.filter(item => item.type === 'badge' && item.visibility === 'public');
  const customItems = portfolio.items.filter(item => item.type === 'custom' && item.visibility === 'public');
  
  return (
    <div className="public-portfolio">
      {/* Portfolio Header */}
      <div 
        className="portfolio-header"
        style={{ backgroundImage: portfolio.coverImage ? `url(${portfolio.coverImage})` : 'none' }}
      >
        <Container>
          <div className="portfolio-header-content">
            <div className="portfolio-user">
              {portfolio.profileImage ? (
                <img 
                  src={portfolio.profileImage} 
                  alt={portfolio.userId.name} 
                  className="portfolio-profile-image"
                />
              ) : (
                <div className="portfolio-profile-placeholder">
                  {portfolio.userId.name.charAt(0)}
                </div>
              )}
              
              <div className="portfolio-user-info">
                <h1>{portfolio.title}</h1>
                <h3>{portfolio.userId.name}</h3>
                
                {portfolio.skills && portfolio.skills.length > 0 && (
                  <div className="portfolio-skills">
                    {portfolio.skills.map((skill, index) => (
                      <Badge key={index} bg="info" className="me-1 mb-1">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Container>
      </div>
      
      <Container className="py-4">
        {/* Bio Section */}
        {portfolio.bio && (
          <Card className="mb-4">
            <Card.Body>
              <h3 className="mb-3">About Me</h3>
              <p className="portfolio-bio">{portfolio.bio}</p>
              
              {/* Social Links */}
              {portfolio.socialLinks && Object.values(portfolio.socialLinks).some(link => link) && (
                <div className="social-links mt-3">
                  {portfolio.socialLinks.website && (
                    <a href={portfolio.socialLinks.website} target="_blank" rel="noopener noreferrer" className="social-link">
                      <i className="fas fa-globe"></i>
                    </a>
                  )}
                  
                  {portfolio.socialLinks.linkedin && (
                    <a href={portfolio.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="social-link">
                      <i className="fab fa-linkedin"></i>
                    </a>
                  )}
                  
                  {portfolio.socialLinks.github && (
                    <a href={portfolio.socialLinks.github} target="_blank" rel="noopener noreferrer" className="social-link">
                      <i className="fab fa-github"></i>
                    </a>
                  )}
                  
                  {portfolio.socialLinks.twitter && (
                    <a href={portfolio.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="social-link">
                      <i className="fab fa-twitter"></i>
                    </a>
                  )}
                  
                  {portfolio.socialLinks.instagram && (
                    <a href={portfolio.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="social-link">
                      <i className="fab fa-instagram"></i>
                    </a>
                  )}
                  
                  {portfolio.socialLinks.youtube && (
                    <a href={portfolio.socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="social-link">
                      <i className="fab fa-youtube"></i>
                    </a>
                  )}
                  
                  {portfolio.socialLinks.other && (
                    <a href={portfolio.socialLinks.other} target="_blank" rel="noopener noreferrer" className="social-link">
                      <i className="fas fa-link"></i>
                    </a>
                  )}
                </div>
              )}
              
              {/* Contact Email */}
              {portfolio.contactEmail && (
                <div className="contact-email mt-3">
                  <Button 
                    variant="outline-primary" 
                    href={`mailto:${portfolio.contactEmail}`}
                    size="sm"
                  >
                    <i className="fas fa-envelope me-2"></i>
                    Contact Me
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        )}
        
        {/* Portfolio Items */}
        <Tabs defaultActiveKey="featured" id="portfolio-tabs" className="mb-4">
          {featuredItems.length > 0 && (
            <Tab eventKey="featured" title="Featured">
              <Row xs={1} md={2} lg={3} className="g-4">
                {featuredItems.map(item => (
                  <Col key={item._id}>
                    <Card 
                      className="portfolio-item-card h-100"
                      onClick={() => handleViewItem(item)}
                    >
                      <div className="portfolio-item-thumbnail">
                        {item.thumbnailUrl ? (
                          <img 
                            src={item.thumbnailUrl} 
                            alt={item.title} 
                            className="portfolio-thumbnail"
                          />
                        ) : (
                          <div className="portfolio-thumbnail-placeholder">
                            <i className={
                              item.type === 'project' ? 'fas fa-project-diagram' :
                              item.type === 'assignment' ? 'fas fa-tasks' :
                              item.type === 'certificate' ? 'fas fa-certificate' :
                              item.type === 'badge' ? 'fas fa-award' :
                              'fas fa-file'
                            }></i>
                          </div>
                        )}
                      </div>
                      
                      <Card.Body>
                        <Card.Title>{item.title}</Card.Title>
                        
                        <div className="portfolio-item-type mb-2">
                          <Badge bg="secondary">
                            {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                          </Badge>
                          
                          {item.courseId && (
                            <Badge bg="primary" className="ms-1">
                              <i className="fas fa-book me-1"></i>
                              {item.courseId.title || 'Course'}
                            </Badge>
                          )}
                        </div>
                        
                        <Card.Text className="portfolio-item-description">
                          {item.description}
                        </Card.Text>
                        
                        {item.tags && item.tags.length > 0 && (
                          <div className="portfolio-item-tags mb-2">
                            {item.tags.map((tag, index) => (
                              <Badge key={index} bg="light" text="dark" className="me-1 mb-1">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </Card.Body>
                      
                      <Card.Footer className="bg-white text-center">
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewItem(item);
                          }}
                        >
                          <i className="fas fa-eye me-1"></i>
                          View Details
                        </Button>
                      </Card.Footer>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Tab>
          )}
          
          {projectItems.length > 0 && (
            <Tab eventKey="projects" title="Projects">
              <Row xs={1} md={2} lg={3} className="g-4">
                {projectItems.map(item => (
                  <Col key={item._id}>
                    <Card 
                      className="portfolio-item-card h-100"
                      onClick={() => handleViewItem(item)}
                    >
                      <div className="portfolio-item-thumbnail">
                        {item.thumbnailUrl ? (
                          <img 
                            src={item.thumbnailUrl} 
                            alt={item.title} 
                            className="portfolio-thumbnail"
                          />
                        ) : (
                          <div className="portfolio-thumbnail-placeholder">
                            <i className="fas fa-project-diagram"></i>
                          </div>
                        )}
                      </div>
                      
                      <Card.Body>
                        <Card.Title>{item.title}</Card.Title>
                        
                        {item.courseId && (
                          <Badge bg="primary" className="mb-2">
                            <i className="fas fa-book me-1"></i>
                            {item.courseId.title || 'Course'}
                          </Badge>
                        )}
                        
                        <Card.Text className="portfolio-item-description">
                          {item.description}
                        </Card.Text>
                        
                        {item.tags && item.tags.length > 0 && (
                          <div className="portfolio-item-tags mb-2">
                            {item.tags.map((tag, index) => (
                              <Badge key={index} bg="light" text="dark" className="me-1 mb-1">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </Card.Body>
                      
                      <Card.Footer className="bg-white text-center">
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewItem(item);
                          }}
                        >
                          <i className="fas fa-eye me-1"></i>
                          View Details
                        </Button>
                      </Card.Footer>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Tab>
          )}
          
          {assignmentItems.length > 0 && (
            <Tab eventKey="assignments" title="Assignments">
              <Row xs={1} md={2} lg={3} className="g-4">
                {assignmentItems.map(item => (
                  <Col key={item._id}>
                    <Card 
                      className="portfolio-item-card h-100"
                      onClick={() => handleViewItem(item)}
                    >
                      <div className="portfolio-item-thumbnail">
                        {item.thumbnailUrl ? (
                          <img 
                            src={item.thumbnailUrl} 
                            alt={item.title} 
                            className="portfolio-thumbnail"
                          />
                        ) : (
                          <div className="portfolio-thumbnail-placeholder">
                            <i className="fas fa-tasks"></i>
                          </div>
                        )}
                      </div>
                      
                      <Card.Body>
                        <Card.Title>{item.title}</Card.Title>
                        
                        {item.courseId && (
                          <Badge bg="primary" className="mb-2">
                            <i className="fas fa-book me-1"></i>
                            {item.courseId.title || 'Course'}
                          </Badge>
                        )}
                        
                        <Card.Text className="portfolio-item-description">
                          {item.description}
                        </Card.Text>
                      </Card.Body>
                      
                      <Card.Footer className="bg-white text-center">
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewItem(item);
                          }}
                        >
                          <i className="fas fa-eye me-1"></i>
                          View Details
                        </Button>
                      </Card.Footer>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Tab>
          )}
          
          {certificateItems.length > 0 && (
            <Tab eventKey="certificates" title="Certificates">
              <Row xs={1} md={2} lg={3} className="g-4">
                {certificateItems.map(item => (
                  <Col key={item._id}>
                    <Card 
                      className="portfolio-item-card h-100"
                      onClick={() => handleViewItem(item)}
                    >
                      <div className="portfolio-item-thumbnail">
                        {item.thumbnailUrl ? (
                          <img 
                            src={item.thumbnailUrl} 
                            alt={item.title} 
                            className="portfolio-thumbnail"
                          />
                        ) : (
                          <div className="portfolio-thumbnail-placeholder">
                            <i className="fas fa-certificate"></i>
                          </div>
                        )}
                      </div>
                      
                      <Card.Body>
                        <Card.Title>{item.title}</Card.Title>
                        
                        {item.courseId && (
                          <Badge bg="primary" className="mb-2">
                            <i className="fas fa-book me-1"></i>
                            {item.courseId.title || 'Course'}
                          </Badge>
                        )}
                        
                        <Card.Text className="portfolio-item-description">
                          {item.description}
                        </Card.Text>
                      </Card.Body>
                      
                      <Card.Footer className="bg-white text-center">
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewItem(item);
                          }}
                        >
                          <i className="fas fa-eye me-1"></i>
                          View Certificate
                        </Button>
                      </Card.Footer>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Tab>
          )}
          
          {badgeItems.length > 0 && (
            <Tab eventKey="badges" title="Badges">
              <Row xs={1} md={2} lg={4} className="g-4">
                {badgeItems.map(item => (
                  <Col key={item._id}>
                    <Card 
                      className="portfolio-item-card h-100"
                      onClick={() => handleViewItem(item)}
                    >
                      <div className="portfolio-item-thumbnail badge-thumbnail">
                        {item.thumbnailUrl ? (
                          <img 
                            src={item.thumbnailUrl} 
                            alt={item.title} 
                            className="portfolio-thumbnail"
                          />
                        ) : (
                          <div className="portfolio-thumbnail-placeholder">
                            <i className="fas fa-award"></i>
                          </div>
                        )}
                      </div>
                      
                      <Card.Body className="text-center">
                        <Card.Title>{item.title}</Card.Title>
                        
                        {item.courseId && (
                          <Badge bg="primary" className="mb-2">
                            <i className="fas fa-book me-1"></i>
                            {item.courseId.title || 'Course'}
                          </Badge>
                        )}
                        
                        <Card.Text className="portfolio-item-description">
                          {item.description}
                        </Card.Text>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Tab>
          )}
          
          {customItems.length > 0 && (
            <Tab eventKey="custom" title="Other">
              <Row xs={1} md={2} lg={3} className="g-4">
                {customItems.map(item => (
                  <Col key={item._id}>
                    <Card 
                      className="portfolio-item-card h-100"
                      onClick={() => handleViewItem(item)}
                    >
                      <div className="portfolio-item-thumbnail">
                        {item.thumbnailUrl ? (
                          <img 
                            src={item.thumbnailUrl} 
                            alt={item.title} 
                            className="portfolio-thumbnail"
                          />
                        ) : (
                          <div className="portfolio-thumbnail-placeholder">
                            <i className="fas fa-file"></i>
                          </div>
                        )}
                      </div>
                      
                      <Card.Body>
                        <Card.Title>{item.title}</Card.Title>
                        
                        {item.courseId && (
                          <Badge bg="primary" className="mb-2">
                            <i className="fas fa-book me-1"></i>
                            {item.courseId.title || 'Course'}
                          </Badge>
                        )}
                        
                        <Card.Text className="portfolio-item-description">
                          {item.description}
                        </Card.Text>
                        
                        {item.tags && item.tags.length > 0 && (
                          <div className="portfolio-item-tags mb-2">
                            {item.tags.map((tag, index) => (
                              <Badge key={index} bg="light" text="dark" className="me-1 mb-1">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </Card.Body>
                      
                      <Card.Footer className="bg-white text-center">
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewItem(item);
                          }}
                        >
                          <i className="fas fa-eye me-1"></i>
                          View Details
                        </Button>
                      </Card.Footer>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Tab>
          )}
          
          {portfolio.items.filter(item => item.visibility === 'public').length === 0 && (
            <Tab eventKey="empty" title="Portfolio">
              <div className="text-center py-5">
                <i className="fas fa-folder-open mb-3" style={{ fontSize: '3rem', color: '#ccc' }}></i>
                <h4>No Portfolio Items</h4>
                <p className="text-muted">
                  This portfolio doesn't have any public items yet.
                </p>
              </div>
            </Tab>
          )}
        </Tabs>
      </Container>
      
      {/* Portfolio Item Modal */}
      <Modal 
        show={showItemModal} 
        onHide={() => {
          setShowItemModal(false);
          setSelectedItem(null);
        }}
        size="lg"
        centered
      >
        {selectedItem && (
          <>
            <Modal.Header closeButton>
              <Modal.Title>{selectedItem.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="portfolio-item-modal-content">
                <div className="portfolio-item-media mb-4">
                  {selectedItem.mediaType === 'image' && (
                    <img 
                      src={selectedItem.mediaUrl} 
                      alt={selectedItem.title} 
                      className="portfolio-item-image"
                    />
                  )}
                  
                  {selectedItem.mediaType === 'video' && (
                    <video 
                      src={selectedItem.mediaUrl} 
                      controls 
                      className="portfolio-item-video"
                    />
                  )}
                  
                  {selectedItem.mediaType === 'document' && (
                    <div className="portfolio-item-document">
                      <iframe
                        src={selectedItem.mediaUrl}
                        title={selectedItem.title}
                        className="portfolio-item-iframe"
                      />
                    </div>
                  )}
                  
                  {selectedItem.mediaType === 'link' && (
                    <div className="portfolio-item-link">
                      <a 
                        href={selectedItem.mediaUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                      >
                        <i className="fas fa-external-link-alt me-2"></i>
                        Open External Link
                      </a>
                    </div>
                  )}
                  
                  {selectedItem.mediaType === 'embed' && (
                    <div className="portfolio-item-embed">
                      <iframe
                        src={selectedItem.mediaUrl}
                        title={selectedItem.title}
                        className="portfolio-item-iframe"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
                
                <div className="portfolio-item-details">
                  <div className="portfolio-item-meta mb-3">
                    <Badge bg="secondary" className="me-2">
                      {selectedItem.type.charAt(0).toUpperCase() + selectedItem.type.slice(1)}
                    </Badge>
                    
                    {selectedItem.courseId && (
                      <Badge bg="primary" className="me-2">
                        <i className="fas fa-book me-1"></i>
                        {selectedItem.courseId.title || 'Course'}
                      </Badge>
                    )}
                    
                    {selectedItem.featured && (
                      <Badge bg="warning">
                        <i className="fas fa-star me-1"></i>
                        Featured
                      </Badge>
                    )}
                  </div>
                  
                  <h5>Description</h5>
                  <p className="portfolio-item-description-full mb-4">
                    {selectedItem.description}
                  </p>
                  
                  {selectedItem.skills && selectedItem.skills.length > 0 && (
                    <div className="portfolio-item-skills mb-3">
                      <h5>Skills</h5>
                      <div>
                        {selectedItem.skills.map((skill, index) => (
                          <Badge key={index} bg="info" className="me-1 mb-1">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {selectedItem.tags && selectedItem.tags.length > 0 && (
                    <div className="portfolio-item-tags mb-3">
                      <h5>Tags</h5>
                      <div>
                        {selectedItem.tags.map((tag, index) => (
                          <Badge key={index} bg="light" text="dark" className="me-1 mb-1">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="portfolio-item-date">
                    <small className="text-muted">
                      Added on {formatDate(selectedItem.createdAt)}
                    </small>
                  </div>
                </div>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button 
                variant="secondary" 
                onClick={() => {
                  setShowItemModal(false);
                  setSelectedItem(null);
                }}
              >
                Close
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </div>
  );
};

export default PublicPortfolio;
