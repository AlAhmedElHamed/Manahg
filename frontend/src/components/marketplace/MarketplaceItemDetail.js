import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert, Modal, Form, Tab, Tabs } from 'react-bootstrap';
import { FaStar, FaHeart, FaShare, FaDownload, FaShoppingCart, FaEye, FaCalendar, FaUser, FaTag, FaExternalLinkAlt, FaPlay, FaImage, FaFileAlt } from 'react-icons/fa';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import MarketplaceLayout from './common/MarketplaceLayout';
import ItemCard from './common/ItemCard';
import './MarketplaceItemDetail.css';

/**
 * Marketplace Item Detail Component
 * 
 * Features:
 * - Comprehensive item information display
 * - Image gallery with zoom
 * - Reviews and ratings
 * - Related items
 * - Purchase/download functionality
 * - Vendor information
 * - Social sharing
 * - Favorites management
 */
const MarketplaceItemDetail = () => {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const { currentUser: user, isAuthenticated } = useAuth();
  
  // State management
  const [itemData, setItemData] = useState({
    item: null,
    vendor: null,
    reviews: [],
    relatedItems: [],
    statistics: {}
  });
  
  const [uiState, setUiState] = useState({
    loading: true,
    error: '',
    activeImageIndex: 0,
    showImageModal: false,
    showReviewModal: false,
    showShareModal: false,
    isFavorite: false,
    isInCart: false,
    isPurchased: false
  });
  
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: '',
    comment: '',
    pros: '',
    cons: '',
    wouldRecommend: true
  });
  
  const [activeTab, setActiveTab] = useState('overview');
  
  // Load item data
  const loadItemData = useCallback(async () => {
    try {
      setUiState(prev => ({ ...prev, loading: true, error: '' }));
      
      const response = await axios.get(`/api/marketplace/items/${itemId}`, {
        headers: {
          'Authorization': isAuthenticated ? `Bearer ${localStorage.getItem('token')}` : undefined
        }
      });
      
      if (response.data.success) {
        setItemData(response.data.data);
        
        // Check user interactions if authenticated
        if (isAuthenticated) {
          const userResponse = await axios.get(`/api/marketplace/items/${itemId}/user-status`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          
          if (userResponse.data.success) {
            setUiState(prev => ({
              ...prev,
              isFavorite: userResponse.data.data.isFavorite,
              isInCart: userResponse.data.data.isInCart,
              isPurchased: userResponse.data.data.isPurchased
            }));
          }
        }
      } else {
        setUiState(prev => ({ ...prev, error: response.data.message || 'Failed to load item' }));
      }
    } catch (err) {
      console.error('Load item error:', err);
      if (err.response?.status === 404) {
        setUiState(prev => ({ ...prev, error: 'Item not found' }));
      } else {
        setUiState(prev => ({ ...prev, error: 'Failed to load item. Please try again.' }));
      }
    } finally {
      setUiState(prev => ({ ...prev, loading: false }));
    }
  }, [itemId, isAuthenticated]);
  
  // Toggle favorite
  const toggleFavorite = useCallback(async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    try {
      const response = await axios.post(
        `/api/marketplace/items/${itemId}/favorite`,
        { action: uiState.isFavorite ? 'remove' : 'add' },
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      
      if (response.data.success) {
        setUiState(prev => ({ ...prev, isFavorite: !prev.isFavorite }));
      }
    } catch (err) {
      console.error('Toggle favorite error:', err);
    }
  }, [itemId, isAuthenticated, uiState.isFavorite, navigate]);
  
  // Add to cart
  const addToCart = useCallback(async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    try {
      const response = await axios.post(
        `/api/marketplace/cart/add`,
        { itemId },
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      
      if (response.data.success) {
        setUiState(prev => ({ ...prev, isInCart: true }));
      }
    } catch (err) {
      console.error('Add to cart error:', err);
    }
  }, [itemId, isAuthenticated, navigate]);
  
  // Purchase item
  const purchaseItem = useCallback(async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    try {
      const response = await axios.post(
        `/api/marketplace/purchase`,
        { itemId },
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      
      if (response.data.success) {
        setUiState(prev => ({ ...prev, isPurchased: true, isInCart: false }));
        // Redirect to payment or success page
        navigate(`/marketplace/purchase/success/${response.data.data.orderId}`);
      }
    } catch (err) {
      console.error('Purchase error:', err);
    }
  }, [itemId, isAuthenticated, navigate]);
  
  // Submit review
  const submitReview = useCallback(async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    try {
      const response = await axios.post(
        `/api/marketplace/items/${itemId}/reviews`,
        reviewForm,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      
      if (response.data.success) {
        setUiState(prev => ({ ...prev, showReviewModal: false }));
        setReviewForm({
          rating: 5,
          title: '',
          comment: '',
          pros: '',
          cons: '',
          wouldRecommend: true
        });
        // Reload item data to show new review
        loadItemData();
      }
    } catch (err) {
      console.error('Submit review error:', err);
    }
  }, [itemId, isAuthenticated, reviewForm, navigate, loadItemData]);
  
  // Share item
  const shareItem = useCallback((platform) => {
    const url = window.location.href;
    const title = itemData.item?.title || 'Check out this item';
    const text = itemData.item?.description || '';
    
    switch (platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`);
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
        break;
      case 'linkedin':
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`);
        break;
      case 'copy':
        navigator.clipboard.writeText(url);
        break;
      default:
        break;
    }
    
    setUiState(prev => ({ ...prev, showShareModal: false }));
  }, [itemData.item]);
  
  // Load data on mount
  useEffect(() => {
    loadItemData();
  }, [loadItemData]);
  
  // Render loading state
  if (uiState.loading) {
    return (
      <MarketplaceLayout>
        <Container className="py-5">
          <div className="text-center">
            <Spinner animation="border" variant="primary" size="lg" />
            <p className="mt-3 text-muted">Loading item details...</p>
          </div>
        </Container>
      </MarketplaceLayout>
    );
  }
  
  // Render error state
  if (uiState.error) {
    return (
      <MarketplaceLayout>
        <Container className="py-5">
          <Alert variant="danger">
            <h5>Error Loading Item</h5>
            <p>{uiState.error}</p>
            <Button variant="primary" onClick={() => navigate('/marketplace')}>Back to Marketplace</Button>
          </Alert>
        </Container>
      </MarketplaceLayout>
    );
  }
  
  const { item, vendor, reviews, relatedItems } = itemData;
  
  if (!item) {
    return (
      <MarketplaceLayout>
        <Container className="py-5">
          <Alert variant="warning">
            <h5>Item Not Found</h5>
            <p>The requested item could not be found.</p>
            <Button variant="primary" onClick={() => navigate('/marketplace')}>Back to Marketplace</Button>
          </Alert>
        </Container>
      </MarketplaceLayout>
    );
  }
  
  return (
    <MarketplaceLayout>
      <div className="marketplace-item-detail">
        <Container className="py-4">
          {/* Item Header */}
          <Row className="mb-4">
            <Col lg={8}>
              <div className="item-header">
                <div className="item-breadcrumb mb-3">
                  <span className="text-muted">
                    <Button variant="link" className="p-0" onClick={() => navigate('/marketplace')}>Marketplace</Button>
                    {item.category && (
                      <>
                        <span className="mx-2">/</span>
                        <Button variant="link" className="p-0" onClick={() => navigate(`/marketplace?category=${item.category.slug}`)}>                          {item.category.name}
                        </Button>
                      </>
                    )}
                    <span className="mx-2">/</span>
                    <span>{item.title}</span>
                  </span>
                </div>
                
                <h1 className="item-title">{item.title}</h1>
                
                <div className="item-meta d-flex align-items-center gap-3 mb-3">
                  <div className="item-rating">
                    <div className="stars">
                      {[1, 2, 3, 4, 5].map(star => (
                        <FaStar
                          key={star}
                          className={star <= Math.round(item.averageRating) ? 'text-warning' : 'text-muted'}
                        />
                      ))}
                    </div>
                    <span className="rating-text ms-2">
                      {item.averageRating?.toFixed(1) || '0.0'} ({item.reviewCount || 0} reviews)
                    </span>
                  </div>
                  
                  <Badge bg={item.type === 'free' ? 'success' : 'primary'}>
                    {item.type}
                  </Badge>
                  
                  <div className="item-stats text-muted">
                    <FaDownload className="me-1" />
                    {item.downloadCount || 0} downloads
                  </div>
                  
                  <div className="item-stats text-muted">
                    <FaEye className="me-1" />
                    {item.viewCount || 0} views
                  </div>
                </div>
                
                <p className="item-description">{item.description}</p>
              </div>
            </Col>
            
            <Col lg={4}>
              <Card className="item-actions-card">
                <Card.Body>
                  <div className="price-section mb-3">
                    {item.pricing?.type === 'free' ? (
                      <h3 className="price text-success">Free</h3>
                    ) : (
                      <div className="price-display">
                        <h3 className="price">${item.pricing?.amount || 0}</h3>
                        {item.pricing?.originalAmount && item.pricing.originalAmount > item.pricing.amount && (
                          <span className="original-price text-muted text-decoration-line-through ms-2">
                            ${item.pricing.originalAmount}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="action-buttons d-grid gap-2">
                    {uiState.isPurchased ? (
                      <Button variant="success" size="lg" disabled>
                        <FaDownload className="me-2" />
                        Purchased
                      </Button>
                    ) : item.pricing?.type === 'free' ? (
                      <Button variant="primary" size="lg" onClick={purchaseItem}>
                        <FaDownload className="me-2" />
                        Download Free
                      </Button>
                    ) : (
                      <>
                        <Button variant="primary" size="lg" onClick={purchaseItem}>
                          <FaShoppingCart className="me-2" />
                          Buy Now
                        </Button>
                        
                        {!uiState.isInCart && (
                          <Button variant="outline-primary" onClick={addToCart}>
                            Add to Cart
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                  
                  <div className="secondary-actions mt-3">
                    <Row>
                      <Col>
                        <Button
                          variant={uiState.isFavorite ? 'danger' : 'outline-secondary'}
                          size="sm"
                          onClick={toggleFavorite}
                          className="w-100"
                        >
                          <FaHeart className="me-1" />
                          {uiState.isFavorite ? 'Favorited' : 'Favorite'}
                        </Button>
                      </Col>
                      <Col>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => setUiState(prev => ({ ...prev, showShareModal: true }))}
                          className="w-100"
                        >
                          <FaShare className="me-1" />
                          Share
                        </Button>
                      </Col>
                    </Row>
                  </div>
                </Card.Body>
              </Card>
              
              {/* Vendor Info */}
              {vendor && (
                <Card className="vendor-card mt-3">
                  <Card.Body>
                    <h6>Vendor</h6>
                    <div className="vendor-info d-flex align-items-center">
                      <img
                        src={vendor.avatar || '/default-avatar.png'}
                        alt={vendor.name}
                        className="vendor-avatar me-3"
                      />
                      <div>
                        <h6 className="mb-1">{vendor.name}</h6>
                        <div className="vendor-rating">
                          {[1, 2, 3, 4, 5].map(star => (
                            <FaStar
                              key={star}
                              className={star <= Math.round(vendor.averageRating) ? 'text-warning' : 'text-muted'}
                              size={12}
                            />
                          ))}
                          <span className="ms-1 text-muted small">
                            ({vendor.reviewCount || 0})
                          </span>
                        </div>
                        <small className="text-muted">
                          {vendor.itemCount || 0} items
                        </small>
                      </div>
                    </div>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="w-100 mt-3"
                      onClick={() => navigate(`/marketplace/vendors/${vendor._id}`)}
                    >
                      View Vendor Profile
                    </Button>
                  </Card.Body>
                </Card>
              )}
            </Col>
          </Row>
          
          {/* Item Content Tabs */}
          <Row>
            <Col>
              <Tabs
                activeKey={activeTab}
                onSelect={(k) => setActiveTab(k)}
                className="item-tabs mb-4"
              >
                <Tab eventKey="overview" title="Overview">
                  <Row>
                    <Col lg={8}>
                      {/* Image Gallery */}
                      {item.images && item.images.length > 0 && (
                        <div className="image-gallery mb-4">
                          <div className="main-image mb-3">
                            <img
                              src={item.images[uiState.activeImageIndex]}
                              alt={item.title}
                              className="img-fluid rounded cursor-pointer"
                              onClick={() => setUiState(prev => ({ ...prev, showImageModal: true }))}
                            />
                          </div>
                          
                          {item.images.length > 1 && (
                            <div className="image-thumbnails">
                              <Row>
                                {item.images.map((image, index) => (
                                  <Col key={index} xs={3} md={2}>
                                    <img
                                      src={image}
                                      alt={`${item.title} ${index + 1}`}
                                      className={`img-fluid rounded cursor-pointer thumbnail ${
                                        index === uiState.activeImageIndex ? 'active' : ''
                                      }`}
                                      onClick={() => setUiState(prev => ({ ...prev, activeImageIndex: index }))}
                                    />
                                  </Col>
                                ))}
                              </Row>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Detailed Description */}
                      <div className="detailed-description">
                        <h5>Description</h5>
                        <div dangerouslySetInnerHTML={{ __html: item.detailedDescription || item.description }} />
                      </div>
                      
                      {/* Features */}
                      {item.features && item.features.length > 0 && (
                        <div className="features mt-4">
                          <h5>Features</h5>
                          <ul className="list-unstyled">
                            {item.features.map((feature, index) => (
                              <li key={index} className="mb-2">
                                <i className="fas fa-check text-success me-2"></i>
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </Col>
                    
                    <Col lg={4}>
                      {/* Item Details */}
                      <Card className="item-details-card">
                        <Card.Header>
                          <h6 className="mb-0">Item Details</h6>
                        </Card.Header>
                        <Card.Body>
                          <div className="detail-item mb-3">
                            <strong>Category:</strong>
                            <span className="ms-2">{item.category?.name || 'Uncategorized'}</span>
                          </div>
                          
                          <div className="detail-item mb-3">
                            <strong>Type:</strong>
                            <span className="ms-2">{item.type}</span>
                          </div>
                          
                          <div className="detail-item mb-3">
                            <strong>Created:</strong>
                            <span className="ms-2">{new Date(item.createdAt).toLocaleDateString()}</span>
                          </div>
                          
                          <div className="detail-item mb-3">
                            <strong>Updated:</strong>
                            <span className="ms-2">{new Date(item.updatedAt).toLocaleDateString()}</span>
                          </div>
                          
                          {item.version && (
                            <div className="detail-item mb-3">
                              <strong>Version:</strong>
                              <span className="ms-2">{item.version}</span>
                            </div>
                          )}
                          
                          {item.compatibility && (
                            <div className="detail-item mb-3">
                              <strong>Compatibility:</strong>
                              <span className="ms-2">{item.compatibility}</span>
                            </div>
                          )}
                          
                          {item.tags && item.tags.length > 0 && (
                            <div className="detail-item">
                              <strong>Tags:</strong>
                              <div className="tags mt-2">
                                {item.tags.map((tag, index) => (
                                  <Badge key={index} bg="secondary" className="me-1 mb-1">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                </Tab>
                
                <Tab eventKey="reviews" title={`Reviews (${reviews.length})`}>
                  <div className="reviews-section">
                    <div className="reviews-header d-flex justify-content-between align-items-center mb-4">
                      <h5>Customer Reviews</h5>
                      {isAuthenticated && !uiState.isPurchased && (
                        <Button
                          variant="primary"
                          onClick={() => setUiState(prev => ({ ...prev, showReviewModal: true }))}
                        >
                          Write a Review
                        </Button>
                      )}
                    </div>
                    
                    {reviews.length === 0 ? (
                      <div className="no-reviews text-center py-5">
                        <p className="text-muted">No reviews yet. Be the first to review this item!</p>
                      </div>
                    ) : (
                      <div className="reviews-list">
                        {reviews.map((review) => (
                          <Card key={review._id} className="review-card mb-3">
                            <Card.Body>
                              <div className="review-header d-flex justify-content-between align-items-start mb-3">
                                <div className="reviewer-info d-flex align-items-center">
                                  <img
                                    src={review.user.avatar || '/default-avatar.png'}
                                    alt={review.user.name}
                                    className="reviewer-avatar me-3"
                                  />
                                  <div>
                                    <h6 className="mb-1">{review.user.name}</h6>
                                    <div className="review-rating">
                                      {[1, 2, 3, 4, 5].map(star => (
                                        <FaStar
                                          key={star}
                                          className={star <= review.rating ? 'text-warning' : 'text-muted'}
                                          size={14}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                </div>
                                <small className="text-muted">
                                  {new Date(review.createdAt).toLocaleDateString()}
                                </small>
                              </div>
                              
                              {review.title && (
                                <h6 className="review-title">{review.title}</h6>
                              )}
                              
                              <p className="review-comment">{review.comment}</p>
                              
                              {(review.pros || review.cons) && (
                                <div className="review-pros-cons mt-3">
                                  {review.pros && (
                                    <div className="pros mb-2">
                                      <strong className="text-success">Pros:</strong>
                                      <span className="ms-2">{review.pros}</span>
                                    </div>
                                  )}
                                  {review.cons && (
                                    <div className="cons">
                                      <strong className="text-danger">Cons:</strong>
                                      <span className="ms-2">{review.cons}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                              
                              {review.wouldRecommend !== undefined && (
                                <div className="recommendation mt-3">
                                  <Badge bg={review.wouldRecommend ? 'success' : 'warning'}>
                                    {review.wouldRecommend ? 'Recommends this item' : 'Does not recommend'}
                                  </Badge>
                                </div>
                              )}
                            </Card.Body>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </Tab>
                
                <Tab eventKey="related" title="Related Items">
                  <div className="related-items">
                    <h5 className="mb-4">You might also like</h5>
                    
                    {relatedItems.length === 0 ? (
                      <div className="no-related text-center py-5">
                        <p className="text-muted">No related items found.</p>
                      </div>
                    ) : (
                      <Row>
                        {relatedItems.map((relatedItem) => (
                          <Col key={relatedItem._id} lg={4} md={6} className="mb-4">
                            <ItemCard
                              item={relatedItem}
                              onClick={() => navigate(`/marketplace/items/${relatedItem._id}`)}
                              showActions={true}
                            />
                          </Col>
                        ))}
                      </Row>
                    )}
                  </div>
                </Tab>
              </Tabs>
            </Col>
          </Row>
        </Container>
        
        {/* Image Modal */}
        <Modal
          show={uiState.showImageModal}
          onHide={() => setUiState(prev => ({ ...prev, showImageModal: false }))}
          size="lg"
          centered
        >
          <Modal.Body className="p-0">
            <img
              src={item.images?.[uiState.activeImageIndex]}
              alt={item.title}
              className="img-fluid w-100"
            />
          </Modal.Body>
        </Modal>
        
        {/* Review Modal */}
        <Modal
          show={uiState.showReviewModal}
          onHide={() => setUiState(prev => ({ ...prev, showReviewModal: false }))}
          size="lg"
        >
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
                      className={`cursor-pointer ${star <= reviewForm.rating ? 'text-warning' : 'text-muted'}`}
                      size={24}
                      onClick={() => setReviewForm(prev => ({ ...prev, rating: star }))}
                    />
                  ))}
                </div>
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Review Title</Form.Label>
                <Form.Control
                  type="text"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Summarize your review"
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Review</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                  placeholder="Share your experience with this item"
                  required
                />
              </Form.Group>
              
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Pros</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      value={reviewForm.pros}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, pros: e.target.value }))}
                      placeholder="What did you like?"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Cons</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      value={reviewForm.cons}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, cons: e.target.value }))}
                      placeholder="What could be improved?"
                    />
                  </Form.Group>
                </Col>
              </Row>
              
              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  label="I would recommend this item to others"
                  checked={reviewForm.wouldRecommend}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, wouldRecommend: e.target.checked }))}
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setUiState(prev => ({ ...prev, showReviewModal: false }))}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={submitReview}
              disabled={!reviewForm.comment.trim()}
            >
              Submit Review
            </Button>
          </Modal.Footer>
        </Modal>
        
        {/* Share Modal */}
        <Modal
          show={uiState.showShareModal}
          onHide={() => setUiState(prev => ({ ...prev, showShareModal: false }))}
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title>Share this Item</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="share-options d-grid gap-2">
              <Button variant="primary" onClick={() => shareItem('twitter')}>
                Share on Twitter
              </Button>
              <Button variant="primary" onClick={() => shareItem('facebook')}>
                Share on Facebook
              </Button>
              <Button variant="primary" onClick={() => shareItem('linkedin')}>
                Share on LinkedIn
              </Button>
              <Button variant="outline-secondary" onClick={() => shareItem('copy')}>
                Copy Link
              </Button>
            </div>
          </Modal.Body>
        </Modal>
      </div>
    </MarketplaceLayout>
  );
};

export default MarketplaceItemDetail;