import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Form, Badge } from 'react-bootstrap';
import { FaShoppingCart, FaTrash, FaPlus, FaMinus, FaCreditCard, FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import './ShoppingCart.css';

/**
 * Shopping Cart Component
 * 
 * Manages user's shopping cart with features:
 * - Display cart items with quantities
 * - Update item quantities
 * - Remove items from cart
 * - Calculate totals and discounts
 * - Proceed to checkout
 * - Apply coupon codes
 */
const ShoppingCart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingItems, setUpdatingItems] = useState(new Set());
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  // Fetch cart items
  useEffect(() => {
    fetchCartItems();
  }, [user]);

  const fetchCartItems = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Mock data for development - replace with actual API call
      const mockCartItems = [
        {
          id: 1,
          itemId: 101,
          title: 'Advanced React Development Course',
          description: 'Master React with hooks, context, and advanced patterns',
          price: 99.99,
          originalPrice: 149.99,
          image: '/api/placeholder/150/100',
          vendor: {
            name: 'Tech Academy',
            id: 'tech-academy'
          },
          category: 'Programming',
          quantity: 1,
          addedAt: '2024-01-15T10:30:00Z'
        },
        {
          id: 2,
          itemId: 102,
          title: 'Digital Marketing Masterclass',
          description: 'Complete guide to modern digital marketing strategies',
          price: 79.99,
          originalPrice: 119.99,
          image: '/api/placeholder/150/100',
          vendor: {
            name: 'Marketing Pro',
            id: 'marketing-pro'
          },
          category: 'Marketing',
          quantity: 1,
          addedAt: '2024-01-14T15:45:00Z'
        }
      ];
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setCartItems(mockCartItems);
    } catch (err) {
      setError('Failed to load cart items. Please try again.');
      console.error('Error fetching cart:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      setUpdatingItems(prev => new Set([...prev, itemId]));
      
      // TODO: Replace with actual API call
      // await api.put(`/marketplace/cart/${itemId}`, { quantity: newQuantity });
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setCartItems(prev => 
        prev.map(item => 
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      );
    } catch (err) {
      setError('Failed to update quantity.');
      console.error('Error updating quantity:', err);
    } finally {
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      setUpdatingItems(prev => new Set([...prev, itemId]));
      
      // TODO: Replace with actual API call
      // await api.delete(`/marketplace/cart/${itemId}`);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setCartItems(prev => prev.filter(item => item.id !== itemId));
    } catch (err) {
      setError('Failed to remove item from cart.');
      console.error('Error removing from cart:', err);
    } finally {
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    
    try {
      setCouponLoading(true);
      
      // TODO: Replace with actual API call
      // const response = await api.post('/marketplace/cart/coupon', { code: couponCode });
      
      // Mock coupon validation
      const mockCoupons = {
        'SAVE10': { discount: 10, type: 'percentage' },
        'WELCOME20': { discount: 20, type: 'percentage' },
        'FLAT15': { discount: 15, type: 'fixed' }
      };
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const coupon = mockCoupons[couponCode.toUpperCase()];
      if (coupon) {
        setAppliedCoupon({ code: couponCode.toUpperCase(), ...coupon });
        setCouponCode('');
      } else {
        setError('Invalid coupon code.');
      }
    } catch (err) {
      setError('Failed to apply coupon.');
      console.error('Error applying coupon:', err);
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const originalTotal = cartItems.reduce((sum, item) => sum + ((item.originalPrice || item.price) * item.quantity), 0);
  const itemSavings = originalTotal - subtotal;
  
  let couponDiscount = 0;
  if (appliedCoupon) {
    couponDiscount = appliedCoupon.type === 'percentage' 
      ? (subtotal * appliedCoupon.discount / 100)
      : appliedCoupon.discount;
  }
  
  const total = Math.max(0, subtotal - couponDiscount);
  const totalSavings = itemSavings + couponDiscount;

  const handleCheckout = () => {
    // TODO: Implement checkout process
    navigate('/marketplace/checkout', { 
      state: { 
        cartItems, 
        subtotal, 
        couponDiscount, 
        total,
        appliedCoupon 
      } 
    });
  };

  if (loading) {
    return (
      <Container className="cart-container py-4">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading your cart...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="cart-container py-4">
      <Row>
        <Col>
          <div className="cart-header mb-4">
            <Button 
              variant="outline-secondary" 
              onClick={() => navigate('/marketplace')}
              className="mb-3"
            >
              <FaArrowLeft className="me-2" />
              Continue Shopping
            </Button>
            
            <h2 className="cart-title">
              <FaShoppingCart className="me-2" />
              Shopping Cart
            </h2>
            <p className="cart-subtitle text-muted">
              {cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart
            </p>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {cartItems.length === 0 ? (
            <Card className="empty-cart-card text-center py-5">
              <Card.Body>
                <FaShoppingCart size={64} className="text-muted mb-3" />
                <h4>Your cart is empty</h4>
                <p className="text-muted mb-4">
                  Discover amazing courses and resources in our marketplace!
                </p>
                <Button 
                  variant="primary" 
                  onClick={() => navigate('/marketplace')}
                >
                  Start Shopping
                </Button>
              </Card.Body>
            </Card>
          ) : (
            <Row>
              <Col lg={8}>
                <div className="cart-items">
                  {cartItems.map((item) => (
                    <Card key={item.id} className="cart-item-card mb-3">
                      <Card.Body>
                        <Row className="align-items-center">
                          <Col md={2}>
                            <img 
                              src={item.image} 
                              alt={item.title}
                              className="cart-item-image"
                            />
                          </Col>
                          
                          <Col md={5}>
                            <h6 className="cart-item-title">{item.title}</h6>
                            <p className="cart-item-vendor text-muted small">
                              by {item.vendor.name}
                            </p>
                            <p className="cart-item-category small">
                              <Badge bg="secondary">{item.category}</Badge>
                            </p>
                          </Col>
                          
                          <Col md={2}>
                            <div className="quantity-controls">
                              <Button
                                variant="outline-secondary"
                                size="sm"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                disabled={item.quantity <= 1 || updatingItems.has(item.id)}
                              >
                                <FaMinus />
                              </Button>
                              
                              <span className="quantity-display mx-2">
                                {updatingItems.has(item.id) ? (
                                  <Spinner size="sm" animation="border" />
                                ) : (
                                  item.quantity
                                )}
                              </span>
                              
                              <Button
                                variant="outline-secondary"
                                size="sm"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                disabled={updatingItems.has(item.id)}
                              >
                                <FaPlus />
                              </Button>
                            </div>
                          </Col>
                          
                          <Col md={2}>
                            <div className="cart-item-price">
                              <div className="current-price fw-bold">
                                ${(item.price * item.quantity).toFixed(2)}
                              </div>
                              {item.originalPrice && item.originalPrice > item.price && (
                                <div className="original-price text-muted small">
                                  <del>${(item.originalPrice * item.quantity).toFixed(2)}</del>
                                </div>
                              )}
                            </div>
                          </Col>
                          
                          <Col md={1}>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => removeFromCart(item.id)}
                              disabled={updatingItems.has(item.id)}
                            >
                              <FaTrash />
                            </Button>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              </Col>
              
              <Col lg={4}>
                <Card className="cart-summary-card">
                  <Card.Header>
                    <h5 className="mb-0">Order Summary</h5>
                  </Card.Header>
                  
                  <Card.Body>
                    <div className="summary-line">
                      <span>Subtotal:</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    
                    {itemSavings > 0 && (
                      <div className="summary-line text-success">
                        <span>Item Savings:</span>
                        <span>-${itemSavings.toFixed(2)}</span>
                      </div>
                    )}
                    
                    {appliedCoupon && (
                      <div className="summary-line text-success">
                        <span>
                          Coupon ({appliedCoupon.code})
                          <Button 
                            variant="link" 
                            size="sm" 
                            className="p-0 ms-1"
                            onClick={removeCoupon}
                          >
                            <FaTrash size={12} />
                          </Button>
                        </span>
                        <span>-${couponDiscount.toFixed(2)}</span>
                      </div>
                    )}
                    
                    <hr />
                    
                    <div className="summary-line fw-bold">
                      <span>Total:</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                    
                    {totalSavings > 0 && (
                      <div className="total-savings text-success small">
                        You save ${totalSavings.toFixed(2)}!
                      </div>
                    )}
                    
                    <hr />
                    
                    {/* Coupon Code Section */}
                    <div className="coupon-section mb-3">
                      <Form.Group>
                        <Form.Label className="small fw-bold">Coupon Code</Form.Label>
                        <div className="d-flex">
                          <Form.Control
                            type="text"
                            placeholder="Enter code"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            disabled={couponLoading}
                          />
                          <Button
                            variant="outline-primary"
                            onClick={applyCoupon}
                            disabled={!couponCode.trim() || couponLoading}
                            className="ms-2"
                          >
                            {couponLoading ? (
                              <Spinner size="sm" animation="border" />
                            ) : (
                              'Apply'
                            )}
                          </Button>
                        </div>
                      </Form.Group>
                    </div>
                    
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={handleCheckout}
                      className="w-100"
                      disabled={cartItems.length === 0}
                    >
                      <FaCreditCard className="me-2" />
                      Proceed to Checkout
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default ShoppingCart;