import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Spinner, Table, Badge } from 'react-bootstrap';
import { FaCreditCard, FaPaypal, FaStripe, FaPlus, FaTrash, FaEdit, FaCheck } from 'react-icons/fa';
import './PaymentMethodsPage.css';

const PaymentMethodsPage = () => {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Fetch payment methods
  useEffect(() => {
    const fetchPaymentMethods = async () => {
      try {
        setLoading(true);
        // Mock data for development
        setTimeout(() => {
          setPaymentMethods([
            {
              id: 1,
              type: 'stripe',
              name: 'Stripe',
              isDefault: true,
              isActive: true,
              config: {
                publicKey: 'pk_test_sample',
                secretKey: '••••••••••••••••••••••',
                webhookSecret: '••••••••••••••••••••••'
              },
              supportedCards: ['visa', 'mastercard', 'amex', 'discover']
            },
            {
              id: 2,
              type: 'paypal',
              name: 'PayPal',
              isDefault: false,
              isActive: true,
              config: {
                clientId: 'sample_client_id',
                clientSecret: '••••••••••••••••••••••',
                environment: 'sandbox'
              }
            }
          ]);
          setLoading(false);
        }, 1000);
      } catch (err) {
        setError('Failed to load payment methods. Please try again.');
        setLoading(false);
      }
    };
    
    fetchPaymentMethods();
  }, []);
  
  // Handle delete payment method
  const handleDeleteMethod = (id) => {
    if (window.confirm('Are you sure you want to delete this payment method?')) {
      setPaymentMethods(paymentMethods.filter(method => method.id !== id));
      showSuccessMessage();
    }
  };
  
  // Handle set default payment method
  const handleSetDefault = (id) => {
    setPaymentMethods(paymentMethods.map(method => ({
      ...method,
      isDefault: method.id === id
    })));
    showSuccessMessage();
  };
  
  // Handle toggle active status
  const handleToggleActive = (id) => {
    setPaymentMethods(paymentMethods.map(method => 
      method.id === id ? { ...method, isActive: !method.isActive } : method
    ));
    showSuccessMessage();
  };
  
  // Show success message
  const showSuccessMessage = () => {
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };
  
  // Get icon for payment method type
  const getPaymentIcon = (type) => {
    switch (type) {
      case 'stripe':
        return <FaStripe size={24} />;
      case 'paypal':
        return <FaPaypal size={24} />;
      default:
        return <FaCreditCard size={24} />;
    }
  };

  return (
    <Container className="payment-methods-page py-4">
      <Row className="mb-4">
        <Col>
          <h1 className="page-title">Payment Methods</h1>
          <p className="text-muted">Manage your payment gateways and settings</p>
        </Col>
        <Col xs="auto">
          <Button variant="primary">
            <FaPlus className="me-2" /> Add Payment Method
          </Button>
        </Col>
      </Row>
      
      {saveSuccess && (
        <Alert variant="success" className="mb-4">
          Payment method settings updated successfully!
        </Alert>
      )}
      
      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}
      
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Payment Gateways</h5>
        </Card.Header>
        <Card.Body>
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
              <p className="mt-2">Loading payment methods...</p>
            </div>
          ) : paymentMethods.length === 0 ? (
            <div className="text-center py-5">
              <p className="mb-3">No payment methods configured yet.</p>
              <Button variant="primary">
                <FaPlus className="me-2" /> Add Your First Payment Method
              </Button>
            </div>
          ) : (
            <Table responsive className="payment-methods-table">
              <thead>
                <tr>
                  <th>Payment Method</th>
                  <th>Status</th>
                  <th>Default</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paymentMethods.map(method => (
                  <tr key={method.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="payment-icon me-3">
                          {getPaymentIcon(method.type)}
                        </div>
                        <div>
                          <h6 className="mb-0">{method.name}</h6>
                          <small className="text-muted">
                            {method.type === 'stripe' ? 'Credit/Debit Cards' : 'PayPal Account'}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge bg={method.isActive ? 'success' : 'secondary'}>
                        {method.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td>
                      {method.isDefault ? (
                        <Badge bg="primary">Default</Badge>
                      ) : (
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => handleSetDefault(method.id)}
                        >
                          Set as Default
                        </Button>
                      )}
                    </td>
                    <td>
                      <Button 
                        variant="outline-secondary" 
                        size="sm" 
                        className="me-2"
                      >
                        <FaEdit /> Edit
                      </Button>
                      <Button 
                        variant={method.isActive ? 'outline-warning' : 'outline-success'} 
                        size="sm" 
                        className="me-2"
                        onClick={() => handleToggleActive(method.id)}
                      >
                        {method.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDeleteMethod(method.id)}
                      >
                        <FaTrash /> Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
      
      <Card>
        <Card.Header>
          <h5 className="mb-0">Payment Settings</h5>
        </Card.Header>
        <Card.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Currency</Form.Label>
                  <Form.Select defaultValue="USD">
                    <option value="USD">US Dollar (USD)</option>
                    <option value="EUR">Euro (EUR)</option>
                    <option value="GBP">British Pound (GBP)</option>
                    <option value="CAD">Canadian Dollar (CAD)</option>
                    <option value="AUD">Australian Dollar (AUD)</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Currency Symbol Position</Form.Label>
                  <Form.Select defaultValue="before">
                    <option value="before">Before - $10</option>
                    <option value="after">After - 10$</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Thousand Separator</Form.Label>
                  <Form.Select defaultValue=",">
                    <option value=",">Comma (,)</option>
                    <option value=".">Dot (.)</option>
                    <option value=" ">Space ( )</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Decimal Separator</Form.Label>
                  <Form.Select defaultValue=".">
                    <option value=".">Dot (.)</option>
                    <option value=",">Comma (,)</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Check 
                type="checkbox" 
                id="checkout-terms" 
                label="Require customers to accept terms and conditions before checkout" 
                defaultChecked
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Check 
                type="checkbox" 
                id="checkout-privacy" 
                label="Require customers to accept privacy policy before checkout" 
                defaultChecked
              />
            </Form.Group>
            
            <Form.Group className="mb-4">
              <Form.Label>Terms and Conditions Page</Form.Label>
              <Form.Select defaultValue="terms">
                <option value="">Select a page</option>
                <option value="terms">Terms and Conditions</option>
                <option value="legal">Legal Information</option>
              </Form.Select>
            </Form.Group>
            
            <div className="d-flex justify-content-end">
              <Button variant="primary" onClick={showSuccessMessage}>
                Save Settings
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default PaymentMethodsPage;
