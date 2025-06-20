import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner } from 'react-bootstrap';
import { FaHeart, FaTrash, FaShoppingCart, FaEye } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import ItemCard from '../common/ItemCard';
import './Favorites.css';

/**
 * Favorites Component
 * 
 * Manages user's favorite/wishlist items with features:
 * - Display favorited marketplace items
 * - Remove items from favorites
 * - Add items to cart
 * - Navigate to item details
 * - Empty state handling
 */
const Favorites = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingItems, setRemovingItems] = useState(new Set());

  // Fetch user's favorite items
  useEffect(() => {
    fetchFavorites();
  }, [user]);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Mock data for development - replace with actual API call
      const mockFavorites = [
        {
          id: 1,
          title: 'Advanced React Development Course',
          description: 'Master React with hooks, context, and advanced patterns',
          price: 99.99,
          originalPrice: 149.99,
          image: '/api/placeholder/300/200',
          vendor: {
            name: 'Tech Academy',
            rating: 4.8
          },
          category: 'Programming',
          rating: 4.9,
          reviewCount: 234,
          addedToFavorites: '2024-01-15'
        },
        {
          id: 2,
          title: 'Digital Marketing Masterclass',
          description: 'Complete guide to modern digital marketing strategies',
          price: 79.99,
          originalPrice: 119.99,
          image: '/api/placeholder/300/200',
          vendor: {
            name: 'Marketing Pro',
            rating: 4.7
          },
          category: 'Marketing',
          rating: 4.8,
          reviewCount: 156,
          addedToFavorites: '2024-01-10'
        }
      ];
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setFavorites(mockFavorites);
    } catch (err) {
      setError('Failed to load favorites. Please try again.');
      console.error('Error fetching favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromFavorites = async (itemId) => {
    try {
      setRemovingItems(prev => new Set([...prev, itemId]));
      
      // TODO: Replace with actual API call
      // await api.delete(`/marketplace/favorites/${itemId}`);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setFavorites(prev => prev.filter(item => item.id !== itemId));
    } catch (err) {
      setError('Failed to remove item from favorites.');
      console.error('Error removing from favorites:', err);
    } finally {
      setRemovingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }
  };

  const handleAddToCart = async (item) => {
    try {
      // TODO: Replace with actual API call
      // await api.post('/marketplace/cart', { itemId: item.id });
      
      // For now, just show success message
      alert(`"${item.title}" added to cart!`);
    } catch (err) {
      setError('Failed to add item to cart.');
      console.error('Error adding to cart:', err);
    }
  };

  const handleViewItem = (itemId) => {
    navigate(`/marketplace/items/${itemId}`);
  };

  if (loading) {
    return (
      <Container className="favorites-container py-4">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading your favorites...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="favorites-container py-4">
      <Row>
        <Col>
          <div className="favorites-header mb-4">
            <h2 className="favorites-title">
              <FaHeart className="me-2 text-danger" />
              My Favorites
            </h2>
            <p className="favorites-subtitle text-muted">
              {favorites.length} item{favorites.length !== 1 ? 's' : ''} in your wishlist
            </p>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {favorites.length === 0 ? (
            <Card className="empty-favorites-card text-center py-5">
              <Card.Body>
                <FaHeart size={64} className="text-muted mb-3" />
                <h4>No favorites yet</h4>
                <p className="text-muted mb-4">
                  Start exploring the marketplace and add items to your wishlist!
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
            <Row>
              {favorites.map((item) => (
                <Col key={item.id} lg={4} md={6} className="mb-4">
                  <Card className="favorite-item-card h-100">
                    <div className="favorite-item-image">
                      <img 
                        src={item.image} 
                        alt={item.title}
                        className="card-img-top"
                      />
                      <div className="favorite-item-overlay">
                        <Button
                          variant="outline-light"
                          size="sm"
                          onClick={() => handleViewItem(item.id)}
                          className="me-2"
                        >
                          <FaEye />
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleRemoveFromFavorites(item.id)}
                          disabled={removingItems.has(item.id)}
                        >
                          {removingItems.has(item.id) ? (
                            <Spinner size="sm" animation="border" />
                          ) : (
                            <FaTrash />
                          )}
                        </Button>
                      </div>
                    </div>
                    
                    <Card.Body className="d-flex flex-column">
                      <h6 className="favorite-item-title">{item.title}</h6>
                      <p className="favorite-item-description text-muted small">
                        {item.description}
                      </p>
                      
                      <div className="favorite-item-meta mb-2">
                        <div className="favorite-item-vendor small text-muted">
                          by {item.vendor.name}
                        </div>
                        <div className="favorite-item-added small text-muted">
                          Added {new Date(item.addedToFavorites).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <div className="favorite-item-price mb-3">
                        <span className="current-price fw-bold">${item.price}</span>
                        {item.originalPrice && item.originalPrice > item.price && (
                          <span className="original-price text-muted ms-2">
                            <del>${item.originalPrice}</del>
                          </span>
                        )}
                      </div>
                      
                      <div className="mt-auto">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleAddToCart(item)}
                          className="w-100"
                        >
                          <FaShoppingCart className="me-1" />
                          Add to Cart
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Favorites;