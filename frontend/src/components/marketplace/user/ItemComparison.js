import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge, Table } from 'react-bootstrap';
import { FaBalanceScale, FaTimes, FaPlus, FaShoppingCart, FaHeart, FaEye, FaStar, FaCheck, FaTimes as FaX } from 'react-icons/fa';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import './ItemComparison.css';

/**
 * Item Comparison Component
 * 
 * Allows users to compare marketplace items side by side:
 * - Add/remove items from comparison
 * - View detailed feature comparison
 * - Compare prices, ratings, features
 * - Quick actions (add to cart, favorites)
 * - Responsive comparison table
 */
const ItemComparison = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [comparisonItems, setComparisonItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingToCart, setAddingToCart] = useState(new Set());
  const [addingToFavorites, setAddingToFavorites] = useState(new Set());

  // Maximum items that can be compared
  const MAX_COMPARISON_ITEMS = 4;

  // Load comparison items from URL params or localStorage
  useEffect(() => {
    loadComparisonItems();
  }, [searchParams]);

  const loadComparisonItems = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Get item IDs from URL params or localStorage
      const urlItemIds = searchParams.get('items')?.split(',').filter(Boolean) || [];
      const storageItemIds = JSON.parse(localStorage.getItem('comparisonItems') || '[]');
      const itemIds = urlItemIds.length > 0 ? urlItemIds : storageItemIds;
      
      if (itemIds.length === 0) {
        setComparisonItems([]);
        setLoading(false);
        return;
      }
      
      // Mock data for development - replace with actual API call
      const mockItems = [
        {
          id: 101,
          title: 'Advanced React Development Course',
          description: 'Master React with hooks, context, and advanced patterns',
          price: 99.99,
          originalPrice: 149.99,
          image: '/api/placeholder/200/150',
          vendor: {
            name: 'Tech Academy',
            id: 'tech-academy',
            rating: 4.8
          },
          category: 'Programming',
          rating: 4.9,
          reviewCount: 1250,
          duration: '40 hours',
          level: 'Advanced',
          language: 'English',
          certificate: true,
          downloadable: true,
          mobileAccess: true,
          lifetime: true,
          features: [
            'React Hooks Deep Dive',
            'Context API Mastery',
            'Performance Optimization',
            'Testing Strategies',
            'Real-world Projects',
            '24/7 Support'
          ],
          tags: ['React', 'JavaScript', 'Frontend', 'Web Development']
        },
        {
          id: 102,
          title: 'Digital Marketing Masterclass',
          description: 'Complete guide to modern digital marketing strategies',
          price: 79.99,
          originalPrice: 119.99,
          image: '/api/placeholder/200/150',
          vendor: {
            name: 'Marketing Pro',
            id: 'marketing-pro',
            rating: 4.6
          },
          category: 'Marketing',
          rating: 4.7,
          reviewCount: 890,
          duration: '25 hours',
          level: 'Intermediate',
          language: 'English',
          certificate: true,
          downloadable: false,
          mobileAccess: true,
          lifetime: false,
          features: [
            'SEO Optimization',
            'Social Media Marketing',
            'Email Campaigns',
            'Analytics & Tracking',
            'Content Strategy',
            'Community Support'
          ],
          tags: ['Marketing', 'SEO', 'Social Media', 'Analytics']
        },
        {
          id: 103,
          title: 'UI/UX Design Fundamentals',
          description: 'Learn the principles of user interface and experience design',
          price: 89.99,
          originalPrice: 129.99,
          image: '/api/placeholder/200/150',
          vendor: {
            name: 'Design Studio',
            id: 'design-studio',
            rating: 4.9
          },
          category: 'Design',
          rating: 4.8,
          reviewCount: 650,
          duration: '30 hours',
          level: 'Beginner',
          language: 'English',
          certificate: true,
          downloadable: true,
          mobileAccess: true,
          lifetime: true,
          features: [
            'Design Principles',
            'Wireframing',
            'Prototyping',
            'User Research',
            'Design Tools',
            'Portfolio Review'
          ],
          tags: ['Design', 'UI', 'UX', 'Figma', 'Adobe XD']
        }
      ];
      
      // Filter items based on IDs
      const filteredItems = mockItems.filter(item => 
        itemIds.includes(item.id.toString())
      );
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setComparisonItems(filteredItems);
      
      // Update localStorage
      localStorage.setItem('comparisonItems', JSON.stringify(filteredItems.map(item => item.id)));
      
    } catch (err) {
      setError('Failed to load comparison items. Please try again.');
      console.error('Error loading comparison items:', err);
    } finally {
      setLoading(false);
    }
  };

  const removeFromComparison = (itemId) => {
    const updatedItems = comparisonItems.filter(item => item.id !== itemId);
    setComparisonItems(updatedItems);
    
    // Update URL and localStorage
    const itemIds = updatedItems.map(item => item.id);
    if (itemIds.length > 0) {
      setSearchParams({ items: itemIds.join(',') });
    } else {
      setSearchParams({});
    }
    localStorage.setItem('comparisonItems', JSON.stringify(itemIds));
  };

  const addToCart = async (item) => {
    try {
      setAddingToCart(prev => new Set([...prev, item.id]));
      
      // TODO: Replace with actual API call
      // await api.post('/marketplace/cart/add', { itemId: item.id });
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Show success message or update cart state
      console.log(`Added ${item.title} to cart`);
      
    } catch (err) {
      setError('Failed to add item to cart. Please try again.');
      console.error('Error adding to cart:', err);
    } finally {
      setAddingToCart(prev => {
        const newSet = new Set(prev);
        newSet.delete(item.id);
        return newSet;
      });
    }
  };

  const addToFavorites = async (item) => {
    try {
      setAddingToFavorites(prev => new Set([...prev, item.id]));
      
      // TODO: Replace with actual API call
      // await api.post('/marketplace/favorites/add', { itemId: item.id });
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Show success message or update favorites state
      console.log(`Added ${item.title} to favorites`);
      
    } catch (err) {
      setError('Failed to add item to favorites. Please try again.');
      console.error('Error adding to favorites:', err);
    } finally {
      setAddingToFavorites(prev => {
        const newSet = new Set(prev);
        newSet.delete(item.id);
        return newSet;
      });
    }
  };

  const viewItem = (itemId) => {
    navigate(`/marketplace/items/${itemId}`);
  };

  const clearComparison = () => {
    setComparisonItems([]);
    setSearchParams({});
    localStorage.removeItem('comparisonItems');
  };

  const renderFeatureComparison = () => {
    if (comparisonItems.length === 0) return null;
    
    // Get all unique features
    const allFeatures = [...new Set(
      comparisonItems.flatMap(item => item.features || [])
    )];
    
    return (
      <Card className="feature-comparison-card mt-4">
        <Card.Header>
          <h5 className="mb-0">Feature Comparison</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table className="comparison-table mb-0">
              <tbody>
                {allFeatures.map((feature, index) => (
                  <tr key={index}>
                    <td className="feature-name">{feature}</td>
                    {comparisonItems.map(item => (
                      <td key={item.id} className="text-center">
                        {item.features?.includes(feature) ? (
                          <FaCheck className="text-success" />
                        ) : (
                          <FaX className="text-muted" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    );
  };

  if (loading) {
    return (
      <Container className="item-comparison-container py-4">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading comparison...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="item-comparison-container py-4">
      <Row>
        <Col>
          <div className="comparison-header mb-4">
            <h2 className="comparison-title">
              <FaBalanceScale className="me-2" />
              Item Comparison
            </h2>
            <p className="comparison-subtitle text-muted">
              Compare up to {MAX_COMPARISON_ITEMS} items side by side
            </p>
            {comparisonItems.length > 0 && (
              <Button 
                variant="outline-danger" 
                size="sm"
                onClick={clearComparison}
              >
                Clear All
              </Button>
            )}
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {comparisonItems.length === 0 ? (
            <Card className="empty-comparison-card text-center py-5">
              <Card.Body>
                <FaBalanceScale size={64} className="text-muted mb-3" />
                <h4>No items to compare</h4>
                <p className="text-muted mb-4">
                  Add items to comparison from the marketplace to see them here.
                </p>
                <Button 
                  variant="primary" 
                  onClick={() => navigate('/marketplace')}
                >
                  Browse Marketplace
                </Button>
              </Card.Body>
            </Card>
          ) : (
            <>
              {/* Main Comparison Cards */}
              <Row className="comparison-items mb-4">
                {comparisonItems.map((item) => (
                  <Col key={item.id} lg={12 / Math.min(comparisonItems.length, 4)} md={6} className="mb-4">
                    <Card className="comparison-item-card h-100">
                      <div className="comparison-item-header">
                        <Button
                          variant="outline-danger"
                          size="sm"
                          className="remove-btn"
                          onClick={() => removeFromComparison(item.id)}
                        >
                          <FaTimes />
                        </Button>
                      </div>
                      
                      <div className="comparison-item-image-container">
                        <img 
                          src={item.image} 
                          alt={item.title}
                          className="comparison-item-image"
                        />
                      </div>
                      
                      <Card.Body className="comparison-item-body">
                        <h6 className="comparison-item-title">{item.title}</h6>
                        <p className="comparison-item-vendor text-muted small">
                          by {item.vendor.name}
                        </p>
                        
                        <div className="comparison-item-rating mb-2">
                          <div className="rating-stars">
                            {[...Array(5)].map((_, i) => (
                              <FaStar 
                                key={i} 
                                className={i < Math.floor(item.rating) ? 'text-warning' : 'text-muted'}
                              />
                            ))}
                          </div>
                          <span className="rating-text small text-muted">
                            {item.rating} ({item.reviewCount} reviews)
                          </span>
                        </div>
                        
                        <div className="comparison-item-price mb-3">
                          <div className="current-price fw-bold text-success">
                            ${item.price.toFixed(2)}
                          </div>
                          {item.originalPrice && item.originalPrice > item.price && (
                            <div className="original-price text-muted small">
                              <del>${item.originalPrice.toFixed(2)}</del>
                            </div>
                          )}
                        </div>
                        
                        <div className="comparison-item-details mb-3">
                          <div className="detail-row">
                            <span className="detail-label">Duration:</span>
                            <span className="detail-value">{item.duration}</span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Level:</span>
                            <Badge bg="secondary" className="detail-badge">{item.level}</Badge>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Category:</span>
                            <Badge bg="primary" className="detail-badge">{item.category}</Badge>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Certificate:</span>
                            <span className="detail-value">
                              {item.certificate ? (
                                <FaCheck className="text-success" />
                              ) : (
                                <FaX className="text-muted" />
                              )}
                            </span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Downloadable:</span>
                            <span className="detail-value">
                              {item.downloadable ? (
                                <FaCheck className="text-success" />
                              ) : (
                                <FaX className="text-muted" />
                              )}
                            </span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Mobile Access:</span>
                            <span className="detail-value">
                              {item.mobileAccess ? (
                                <FaCheck className="text-success" />
                              ) : (
                                <FaX className="text-muted" />
                              )}
                            </span>
                          </div>
                        </div>
                        
                        <div className="comparison-item-actions">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => addToCart(item)}
                            disabled={addingToCart.has(item.id)}
                            className="me-1 mb-1"
                          >
                            {addingToCart.has(item.id) ? (
                              <Spinner size="sm" animation="border" />
                            ) : (
                              <><FaShoppingCart className="me-1" />Add to Cart</>
                            )}
                          </Button>
                          
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => addToFavorites(item)}
                            disabled={addingToFavorites.has(item.id)}
                            className="me-1 mb-1"
                          >
                            {addingToFavorites.has(item.id) ? (
                              <Spinner size="sm" animation="border" />
                            ) : (
                              <FaHeart />
                            )}
                          </Button>
                          
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => viewItem(item.id)}
                            className="mb-1"
                          >
                            <FaEye className="me-1" />View
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
                
                {/* Add More Items Placeholder */}
                {comparisonItems.length < MAX_COMPARISON_ITEMS && (
                  <Col lg={12 / Math.min(comparisonItems.length + 1, 4)} md={6} className="mb-4">
                    <Card className="add-item-card h-100 text-center">
                      <Card.Body className="d-flex flex-column justify-content-center">
                        <FaPlus size={48} className="text-muted mb-3" />
                        <h6 className="text-muted">Add Another Item</h6>
                        <p className="text-muted small mb-3">
                          Compare up to {MAX_COMPARISON_ITEMS} items
                        </p>
                        <Button 
                          variant="outline-primary"
                          onClick={() => navigate('/marketplace')}
                        >
                          Browse Items
                        </Button>
                      </Card.Body>
                    </Card>
                  </Col>
                )}
              </Row>
              
              {/* Feature Comparison Table */}
              {renderFeatureComparison()}
            </>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default ItemComparison;