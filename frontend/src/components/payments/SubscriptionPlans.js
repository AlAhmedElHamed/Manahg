import React, { useState, useEffect, useCallback, Component } from 'react';
import { Container, Row, Col, Card, Button, Alert, Badge, Tabs, Tab, Modal, Form, Spinner, Table } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faTimes, faArrowUp, faArrowDown, faCreditCard, faInfoCircle, faDownload, faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';

// Error Boundary Component
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    console.error('SubscriptionPlans error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary p-4 my-3 bg-light rounded">
          <h3 className="text-danger">Something went wrong</h3>
          <p>We're having trouble loading the subscription plans. Please try refreshing the page.</p>
          <button 
            className="btn btn-primary" 
            onClick={() => this.setState({ hasError: false })}
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Wrap the main component with the error boundary
const SubscriptionPlansWithErrorBoundary = () => {
  return (
    <ErrorBoundary>
      <SubscriptionPlans />
    </ErrorBoundary>
  );
};

const SubscriptionPlans = () => {
  const [tiers, setTiers] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedTier, setSelectedTier] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [originalPrice, setOriginalPrice] = useState(0);
  const [discountedPrice, setDiscountedPrice] = useState(0);
  const [cancelReason, setCancelReason] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('plans');
  
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Use mock data instead of API calls
      // Mock subscription tiers
      const mockTiers = [
        {
          _id: 'free',
          name: 'Free',
          description: 'Basic access to the platform',
          monthlyPrice: 0,
          annualPrice: 0,
          features: [
            { name: '1 course', included: true },
            { name: 'Basic analytics', included: true },
            { name: 'Email support', included: true },
            { name: 'Custom domain', included: false },
            { name: 'White labeling', included: false }
          ],
          slug: 'free',
          recommended: false,
          popular: false
        },
        {
          _id: 'basic',
          name: 'Basic',
          description: 'Essential features for beginners',
          monthlyPrice: 29,
          annualPrice: 290,
          features: [
            { name: '10 courses', included: true },
            { name: 'Standard analytics', included: true },
            { name: 'Priority email support', included: true },
            { name: 'Custom domain', included: true },
            { name: 'White labeling', included: false }
          ],
          slug: 'basic',
          recommended: false,
          popular: true
        },
        {
          _id: 'pro',
          name: 'Professional',
          description: 'Advanced features for professionals',
          monthlyPrice: 79,
          annualPrice: 790,
          features: [
            { name: 'Unlimited courses', included: true },
            { name: 'Advanced analytics', included: true },
            { name: '24/7 support', included: true },
            { name: 'Custom domain', included: true },
            { name: 'White labeling', included: true }
          ],
          slug: 'professional',
          recommended: true,
          popular: false
        },
        {
          _id: 'enterprise',
          name: 'Enterprise',
          description: 'Complete solution for organizations',
          monthlyPrice: 199,
          annualPrice: 1990,
          features: [
            { name: 'Unlimited everything', included: true },
            { name: 'Dedicated support', included: true },
            { name: 'Custom integrations', included: true },
            { name: 'SSO', included: true },
            { name: 'API access', included: true }
          ],
          slug: 'enterprise',
          recommended: false,
          popular: false
        }
      ];
      
      setTiers(mockTiers);
      
      // Mock tier comparison data
      const mockComparison = {
        tiers: [
          { id: 'free', name: 'Free', slug: 'free', monthlyPrice: 0 },
          { id: 'basic', name: 'Basic', slug: 'basic', monthlyPrice: 29 },
          { id: 'pro', name: 'Professional', slug: 'professional', monthlyPrice: 79 },
          { id: 'enterprise', name: 'Enterprise', slug: 'enterprise', monthlyPrice: 199 }
        ],
        features: {
          'Number of courses': { free: '1', basic: '10', professional: 'Unlimited', enterprise: 'Unlimited' },
          'Video hosting': { free: '1GB', basic: '10GB', professional: '100GB', enterprise: 'Unlimited' },
          'Course completion certificates': { free: 'No', basic: 'Yes', professional: 'Yes', enterprise: 'Yes' },
          'Custom domain': { free: 'No', basic: 'Yes', professional: 'Yes', enterprise: 'Yes' },
          'White labeling': { free: 'No', basic: 'No', professional: 'Yes', enterprise: 'Yes' },
          'Affiliate program': { free: 'No', basic: 'Yes', professional: 'Yes', enterprise: 'Yes' },
          'Support channel': { free: 'Email', basic: 'Priority email', professional: '24/7 chat', enterprise: 'Dedicated manager' },
          'Response time': { free: '48 hours', basic: '24 hours', professional: '4 hours', enterprise: '1 hour' }
        }
      };
      
      setComparison(mockComparison);
      
      // Mock current user's subscription if logged in
      if (currentUser) {
        const mockSubscription = {
          id: 'sub_123456',
          status: 'active',
          tier: mockTiers[1], // Basic plan
          tierId: 'basic',
          startDate: '2023-01-01T00:00:00.000Z',
          endDate: '2024-01-01T00:00:00.000Z',
          billingCycle: 'monthly',
          currentPeriodEnd: '2023-06-01T00:00:00.000Z',
          amount: 29
        };
        
        setCurrentSubscription(mockSubscription);
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Error setting up mock subscription data:', err);
      setError('Failed to load subscription information');
    }
  }, []);

  useEffect(() => {
    try {
      fetchData();
    } catch (error) {
      console.error('Error in subscription plans initialization:', error);
      setError('Failed to load subscription data. Please try again later.');
    }
  }, [fetchData]);

  const openSubscribeModal = (tier) => {
    setSelectedTier(tier);
    const price = billingCycle === 'annual' ? tier.annualPrice : tier.monthlyPrice;
    setOriginalPrice(price);
    setDiscountedPrice(price);
    setShowSubscribeModal(true);
  };
  
  const isCurrentTier = (tier) => {
    if (!currentSubscription || !currentSubscription.tier || !tier) return false;
    return tier._id === currentSubscription.tier._id;
  };
  
  const isUpgrade = (tier) => {
    if (!currentSubscription || !currentSubscription.tier || !tier) return false;
    if (!tiers || !Array.isArray(tiers)) return false;
    
    const currentTierIndex = tiers.findIndex(t => t && t._id === currentSubscription.tier._id);
    const newTierIndex = tiers.findIndex(t => t && t._id === tier._id);
    
    if (currentTierIndex === -1 || newTierIndex === -1) return false;
    return newTierIndex > currentTierIndex;
  };
  
  const isDowngrade = (tier) => {
    if (!currentSubscription || !currentSubscription.tier || !tier) return false;
    if (!tiers || !Array.isArray(tiers)) return false;
    
    const currentTierIndex = tiers.findIndex(t => t && t._id === currentSubscription.tier._id);
    const newTierIndex = tiers.findIndex(t => t && t._id === tier._id);
    
    if (currentTierIndex === -1 || newTierIndex === -1) return false;
    return newTierIndex < currentTierIndex;
  };
  
  const getPrice = (tier) => {
    if (!tier) return '';
    
    const price = billingCycle === 'annual' ? tier.annualPrice : tier.monthlyPrice;
    
    if (price === 0) {
      return 'Free';
    }
    
    return (
      <>
        <span className="currency">$</span>
        <span className="amount">{price}</span>
        <span className="period">/{billingCycle === 'annual' ? 'year' : 'month'}</span>
      </>
    );
  };
  
  const validateCoupon = () => {
    // Mock coupon validation
    setCouponError('');
    setCouponSuccess('');
    
    if (!couponCode) {
      setCouponError('Please enter a coupon code');
      return;
    }
    
    // Simulate API call delay
    setTimeout(() => {
      if (couponCode.toLowerCase() === 'discount20') {
        const discount = 0.2; // 20% discount
        const discounted = originalPrice * (1 - discount);
        setDiscountedPrice(discounted);
        setAppliedCoupon({
          code: couponCode,
          discount: discount * 100
        });
        setCouponSuccess(`Coupon applied! You saved ${discount * 100}%`);
      } else {
        setCouponError('Invalid coupon code');
      }
    }, 500);
  };
  
  const removeCoupon = () => {
    setCouponCode('');
    setCouponError('');
    setCouponSuccess('');
    setAppliedCoupon(null);
    
    // Reset to original price
    const price = billingCycle === 'annual' ? selectedTier?.annualPrice : selectedTier?.monthlyPrice;
    setOriginalPrice(price);
    setDiscountedPrice(price);
  };
  
  const handleBillingCycleChange = (cycle) => {
    setBillingCycle(cycle);
    
    // Update prices based on new billing cycle
    if (selectedTier) {
      const price = cycle === 'annual' ? selectedTier.annualPrice : selectedTier.monthlyPrice;
      setOriginalPrice(price);
      
      // Re-apply coupon if one is active
      if (appliedCoupon) {
        validateCoupon();
      } else {
        setDiscountedPrice(price);
      }
    }
  };

  const handleSubscribe = async () => {
    try {
      setProcessingPayment(true);
      
      // Mock subscription process
      setTimeout(() => {
        // Update current subscription with selected tier
        const newSubscription = {
          id: 'sub_' + Math.random().toString(36).substr(2, 9),
          status: 'active',
          tier: selectedTier,
          tierId: selectedTier._id,
          startDate: new Date().toISOString(),
          endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
          billingCycle: billingCycle,
          currentPeriodEnd: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString(),
          amount: discountedPrice
        };
        
        setCurrentSubscription(newSubscription);
        setProcessingPayment(false);
        setShowSubscribeModal(false);
        
        // Show success message
        setError('');
        alert('Subscription successful! Welcome to ' + selectedTier.name + ' plan.');
      }, 1500);
    } catch (err) {
      console.error('Subscription error:', err);
      setProcessingPayment(false);
      setError('Failed to process subscription. Please try again.');
    }
  };

  const handleCancelSubscription = async () => {
    try {
      // Mock cancellation process
      setTimeout(() => {
        const updatedSubscription = {
          ...currentSubscription,
          status: 'canceled'
        };
        
        setCurrentSubscription(updatedSubscription);
        setShowCancelModal(false);
        alert('Your subscription has been canceled. It will remain active until the end of your current billing period.');
      }, 1000);
    } catch (err) {
      console.error('Error canceling subscription:', err);
      setError('Failed to cancel subscription. Please try again.');
    }
  };

  const handleChangeTier = async (tierId) => {
    try {
      // Find the tier
      const tier = tiers.find(t => t._id === tierId);
      if (!tier) {
        setError('Invalid tier selected');
        return;
      }
      
      // Mock tier change process
      setTimeout(() => {
        const updatedSubscription = {
          ...currentSubscription,
          tier: tier,
          tierId: tier._id
        };
        
        setCurrentSubscription(updatedSubscription);
        alert('Your subscription has been updated successfully!');
      }, 1000);
    } catch (err) {
      console.error('Error changing subscription tier:', err);
      setError('Failed to update subscription. Please try again.');
    }
  };

  const calculateSavings = (tier) => {
    if (!tier || !tier.annualPrice || !tier.monthlyPrice) return 0;
    const monthlyCost = tier.monthlyPrice;
    const annualCost = tier.annualPrice / 12;
    const savings = ((monthlyCost - annualCost) / monthlyCost) * 100;
    return Math.round(savings);
  };
  
  const getActionButton = (tier) => {
    if (!tier) return null;
    
    if (isCurrentTier(tier)) {
      return (
        <Button variant="outline-secondary" disabled>
          Current Plan
        </Button>
      );
    }
    
    if (!currentUser) {
      return (
        <Button 
          variant="primary" 
          onClick={() => openSubscribeModal(tier)}
        >
          Subscribe
        </Button>
      );
    }
    
    if (currentSubscription && currentSubscription.status === 'active') {
      if (isUpgrade(tier)) {
        return (
          <Button 
            variant="success" 
            onClick={() => handleChangeTier(tier._id)}
          >
            <FontAwesomeIcon icon={faArrowUp} /> Upgrade
          </Button>
        );
      }
      
      if (isDowngrade(tier)) {
        return (
          <Button 
            variant="warning" 
            onClick={() => handleChangeTier(tier._id)}
          >
            <FontAwesomeIcon icon={faArrowDown} /> Downgrade
          </Button>
        );
      }
    }
    
    return (
      <Button 
        variant="primary" 
        onClick={() => openSubscribeModal(tier)}
      >
        Subscribe
      </Button>
    );
  };

  if (loading) return (
    <Container className="text-center my-5">
      <Spinner animation="border" role="status">
        <span className="visually-hidden">Loading...</span>
      </Spinner>
      <p className="mt-3">Loading subscription plans...</p>
    </Container>
  );

  return (
    <Container className="my-5">
      <h2 className="text-center mb-4">Subscription Plans</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      
      {currentSubscription && currentSubscription.status !== 'none' && (
        <Alert variant={currentSubscription.status === 'active' ? 'success' : 'warning'} className="mb-4">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <strong>Current Plan:</strong> {currentSubscription.tier?.name || 'Unknown'}
              <div>
                <small>
                  Status: <Badge bg={currentSubscription.status === 'active' ? 'success' : 'warning'}>
                    {currentSubscription.status.charAt(0).toUpperCase() + currentSubscription.status.slice(1)}
                  </Badge>
                </small>
                {currentSubscription.currentPeriodEnd && (
                  <small className="ms-3">
                    Next billing date: {new Date(currentSubscription.currentPeriodEnd).toLocaleDateString()}
                  </small>
                )}
              </div>
            </div>
            {currentSubscription.status === 'active' && (
              <Button 
                variant="outline-danger" 
                size="sm"
                onClick={() => setShowCancelModal(true)}
              >
                Cancel Subscription
              </Button>
            )}
          </div>
        </Alert>
      )}
      
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="plans" title="Plans">
          <div className="text-center mb-4">
            <Form.Check
              type="switch"
              id="billing-cycle-switch"
              label={`Billing: ${billingCycle === 'annual' ? 'Annual (Save up to 20%)' : 'Monthly'}`}
              checked={billingCycle === 'annual'}
              onChange={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
              className="d-inline-block"
            />
          </div>
          
          <Row>
            {tiers && tiers.map((tier) => (
              <Col key={tier._id} md={6} lg={3} className="mb-4">
                <Card className={`h-100 ${isCurrentTier(tier) ? 'border-primary' : ''}`}>
                  {isCurrentTier(tier) && (
                    <div className="position-absolute top-0 start-50 translate-middle">
                      <Badge bg="primary" pill>Current Plan</Badge>
                    </div>
                  )}
                  <Card.Header as="h5" className="text-center py-3">
                    {tier.name}
                    {tier.slug === 'professional' && (
                      <Badge bg="info" className="ms-2">Popular</Badge>
                    )}
                  </Card.Header>
                  <Card.Body>
                    <Card.Title className="text-center mb-4 pricing-text">
                      {getPrice(tier)}
                    </Card.Title>
                    <Card.Text className="text-center mb-4">
                      {tier.description}
                    </Card.Text>
                    <ul className="list-unstyled mt-3">
                      {tier.features && tier.features.map((feature, index) => (
                        <li key={index} className="mb-2">
                          <FontAwesomeIcon 
                            icon={feature.included ? faCheck : faTimes} 
                            className={feature.included ? 'text-success' : 'text-danger'}
                            fixedWidth 
                          />
                          {feature.name}
                          {feature.included && feature.limit && (
                            <small className="text-muted ms-1">(up to {feature.limit})</small>
                          )}
                        </li>
                      ))}
                    </ul>
                  </Card.Body>
                  <Card.Footer className="text-center py-3">
                    {getActionButton(tier)}
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
        </Tab>
        
        <Tab eventKey="compare" title="Compare Plans">
          {comparison ? (
            <div className="table-responsive">
              <table className="table table-bordered comparison-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    {comparison && comparison.tiers && comparison.tiers.map(tier => (
                      <th key={tier.id} className="text-center">
                        {tier.name}
                        <div className="pricing-small">
                          ${tier.monthlyPrice}/mo
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparison && comparison.features && Object.entries(comparison.features).map(([feature, values]) => (
                    <tr key={feature}>
                      <td>{feature}</td>
                      {comparison && comparison.tiers && comparison.tiers.map(tier => (
                        <td key={`${tier.slug}-${feature}`} className="text-center">
                          {values[tier.slug] === 'Yes' ? (
                            <FontAwesomeIcon icon={faCheck} className="text-success" />
                          ) : values[tier.slug] === 'No' ? (
                            <FontAwesomeIcon icon={faTimes} className="text-danger" />
                          ) : (
                            values[tier.slug]
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Alert variant="info">Comparison data not available</Alert>
          )}
        </Tab>
      </Tabs>
      
      {/* Billing History Section */}
      {currentUser && currentSubscription && (
        <div className="billing-history mt-5">
          <div className="billing-header d-flex justify-content-between align-items-center mb-3">
            <h3>Billing History</h3>
            <div className="billing-actions">
              <Button variant="outline-secondary">
                <FontAwesomeIcon icon={faDownload} /> Export
              </Button>
            </div>
          </div>
          <div className="billing-table-container">
            <Table className="billing-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Invoice</th>
                </tr>
              </thead>
              <tbody>
                {/* Mock billing history data */}
                {[
                  {
                    date: 'May 1, 2023',
                    description: 'Pro Plan Subscription',
                    amount: '$49.00',
                    status: 'Paid',
                    statusClass: 'success'
                  },
                  {
                    date: 'Apr 1, 2023',
                    description: 'Pro Plan Subscription',
                    amount: '$49.00',
                    status: 'Paid',
                    statusClass: 'success'
                  },
                  {
                    date: 'Mar 1, 2023',
                    description: 'Pro Plan Subscription',
                    amount: '$49.00',
                    status: 'Paid',
                    statusClass: 'success'
                  },
                  {
                    date: 'Feb 1, 2023',
                    description: 'Basic Plan Subscription',
                    amount: '$29.00',
                    status: 'Paid',
                    statusClass: 'success'
                  },
                  {
                    date: 'Jan 1, 2023',
                    description: 'Basic Plan Subscription',
                    amount: '$29.00',
                    status: 'Refunded',
                    statusClass: 'warning'
                  }
                ].map((item, index) => (
                  <tr key={index}>
                    <td>{item.date}</td>
                    <td>{item.description}</td>
                    <td>{item.amount}</td>
                    <td><span className={`status-badge ${item.statusClass}`}>{item.status}</span></td>
                    <td>
                      <Button variant="link" size="sm">
                        <FontAwesomeIcon icon={faDownload} /> PDF
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          <div className="billing-pagination d-flex justify-content-between align-items-center mt-3">
            <Button variant="outline-secondary" size="sm" disabled>
              <FontAwesomeIcon icon={faChevronLeft} /> Previous
            </Button>
            <span className="pagination-info">Page 1 of 1</span>
            <Button variant="outline-secondary" size="sm" disabled>
              Next <FontAwesomeIcon icon={faChevronRight} />
            </Button>
          </div>
        </div>
      )}
      
      {/* Subscribe Modal */}
      <Modal show={showSubscribeModal} onHide={() => setShowSubscribeModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Subscribe to {selectedTier?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info">
            <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
            You are about to subscribe to the {selectedTier?.name} plan.
          </Alert>
          
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Billing Cycle</Form.Label>
              <Form.Select 
                value={billingCycle}
                onChange={(e) => setBillingCycle(e.target.value)}
              >
                <option value="monthly">Monthly - ${selectedTier?.monthlyPrice}/month</option>
                <option value="annual">Annual - ${selectedTier?.annualPrice}/year (Save {calculateSavings(selectedTier)}%)</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Payment Method</Form.Label>
              <Form.Select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="credit_card">Credit Card</option>
                <option value="paypal">PayPal</option>
              </Form.Select>
            </Form.Group>
          </Form>
          
          {paymentMethod === 'credit_card' && (
            <div className="border p-3 rounded mb-3">
              <h6>
                <FontAwesomeIcon icon={faCreditCard} className="me-2" />
                Payment Information
              </h6>
              <p className="text-muted small mb-0">
                In a production environment, this would integrate with a payment processor like Stripe.
                For this demo, we'll simulate the payment process.
              </p>
            </div>
          )}
          
          {/* Coupon Code Section */}
          <Form.Group className="mb-3 mt-4 border-top pt-3">
            <Form.Label>Have a coupon code?</Form.Label>
            <div className="d-flex">
              <Form.Control
                type="text"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                disabled={!!appliedCoupon}
                className="me-2"
              />
              {!appliedCoupon ? (
                <Button 
                  variant="outline-primary" 
                  onClick={validateCoupon}
                >
                  Apply
                </Button>
              ) : (
                <Button 
                  variant="outline-danger" 
                  onClick={removeCoupon}
                >
                  Remove
                </Button>
              )}
            </div>
            {couponError && (
              <div className="text-danger small mt-1">{couponError}</div>
            )}
            {couponSuccess && (
              <div className="text-success small mt-1">{couponSuccess}</div>
            )}
          </Form.Group>
          
          {/* Price Summary */}
          <div className="d-flex justify-content-between border-top pt-3 mt-3">
            <div>
              <strong>Total:</strong>
            </div>
            <div className="text-end">
              {appliedCoupon && (
                <div className="text-decoration-line-through text-muted small">
                  {billingCycle === 'monthly' ? (
                    <span>${originalPrice}/month</span>
                  ) : (
                    <span>${originalPrice}/year</span>
                  )}
                </div>
              )}
              <div className={appliedCoupon ? 'text-success fw-bold' : ''}>
                {billingCycle === 'monthly' ? (
                  <span>${discountedPrice}/month</span>
                ) : (
                  <span>${discountedPrice}/year</span>
                )}
              </div>
              {appliedCoupon && (
                <div className="text-success small">
                  Coupon: {couponCode} applied
                </div>
              )}
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSubscribeModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSubscribe}
            disabled={processingPayment}
          >
            {processingPayment ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Processing...
              </>
            ) : (
              'Subscribe Now'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Cancel Subscription Modal */}
      <Modal show={showCancelModal} onHide={() => setShowCancelModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Cancel Subscription</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="warning">
            <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
            Are you sure you want to cancel your subscription?
          </Alert>
          <p>
            Your subscription will remain active until the end of your current billing period on {currentSubscription && new Date(currentSubscription.currentPeriodEnd).toLocaleDateString()}.
          </p>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Please tell us why you're canceling:</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3} 
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Please tell us why you're canceling..."
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCancelModal(false)}>
            Keep Subscription
          </Button>
          <Button 
            variant="danger" 
            onClick={handleCancelSubscription}
          >
            Confirm Cancellation
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default SubscriptionPlansWithErrorBoundary;
