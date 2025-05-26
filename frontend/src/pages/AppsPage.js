import React, {useState, useEffect, useCallback} from 'react';
import { Card, Container, Row, Col, Button } from 'react-bootstrap';
import { FaPlus } from 'react-icons/fa';

const AppsPage = () => {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading apps data
    setTimeout(() => {
      setApps([
        {
          id: 1,
          name: 'Email Marketing',
          description: 'Connect your email marketing provider to automate campaigns',
          icon: '📧',
          status: 'connected',
          provider: 'Mailchimp'
        },
        {
          id: 2,
          name: 'Social Media',
          description: 'Share your courses and funnels on social media platforms',
          icon: '📱',
          status: 'available',
          provider: null
        },
        {
          id: 3,
          name: 'Analytics',
          description: 'Advanced analytics and tracking for your funnels',
          icon: '📊',
          status: 'available',
          provider: null
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Apps & Integrations</h1>
        <Button variant="primary">
          <FaPlus className="me-2" /> Add New Integration
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading available apps...</p>
        </div>
      ) : (
        <Row>
          {apps.map((app) => (
            <Col md={4} className="mb-4" key={app.id}>
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <div className="d-flex align-items-center mb-3">
                    <div className="app-icon me-3 fs-1">{app.icon}</div>
                    <div>
                      <Card.Title>{app.name}</Card.Title>
                      {app.status === 'connected' && (
                        <span className="badge bg-success">Connected to {app.provider}</span>
                      )}
                    </div>
                  </div>
                  <Card.Text>{app.description}</Card.Text>
                </Card.Body>
                <Card.Footer className="bg-white border-top-0">
                  <Button 
                    variant={app.status === 'connected' ? "outline-primary" : "primary"} 
                    className="w-100"
                  >
                    {app.status === 'connected' ? 'Manage Connection' : 'Connect'}
                  </Button>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default AppsPage;
