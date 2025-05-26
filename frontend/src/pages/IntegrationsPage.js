import React, {useState, useEffect, useCallback} from 'react';
import { Container, Row, Col, Card, Button, Badge, Form, InputGroup, Tabs, Tab } from 'react-bootstrap';
import { FaPlus, FaSearch, FaFilter, FaCheck, FaExternalLinkAlt } from 'react-icons/fa';

const IntegrationsPage = () => {
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    // Simulate loading integrations data
    setTimeout(() => {
      setIntegrations([
        {
          id: 1,
          name: 'Mailchimp',
          description: 'Connect your email marketing campaigns with your funnels',
          category: 'email',
          status: 'connected',
          icon: '📧',
          popular: true
        },
        {
          id: 2,
          name: 'Stripe',
          description: 'Process payments and manage subscriptions',
          category: 'payment',
          status: 'connected',
          icon: '💳',
          popular: true
        },
        {
          id: 3,
          name: 'PayPal',
          description: 'Accept payments through PayPal',
          category: 'payment',
          status: 'available',
          icon: '💰',
          popular: true
        },
        {
          id: 4,
          name: 'Google Analytics',
          description: 'Track visitor behavior and conversion metrics',
          category: 'analytics',
          status: 'connected',
          icon: '📊',
          popular: true
        },
        {
          id: 5,
          name: 'Facebook Pixel',
          description: 'Track conversions from Facebook ads',
          category: 'analytics',
          status: 'available',
          icon: '👁️',
          popular: true
        },
        {
          id: 6,
          name: 'Zapier',
          description: 'Connect with thousands of apps and automate workflows',
          category: 'automation',
          status: 'available',
          icon: '⚡',
          popular: true
        },
        {
          id: 7,
          name: 'Slack',
          description: 'Get notifications and updates in your Slack channels',
          category: 'notification',
          status: 'available',
          icon: '💬',
          popular: false
        },
        {
          id: 8,
          name: 'Zoom',
          description: 'Schedule and manage webinars and meetings',
          category: 'webinar',
          status: 'available',
          icon: '🎥',
          popular: false
        },
        {
          id: 9,
          name: 'WordPress',
          description: 'Embed your funnels in WordPress sites',
          category: 'cms',
          status: 'available',
          icon: '📝',
          popular: false
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredIntegrations = integrations.filter(integration => {
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          integration.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') {
      return matchesSearch;
    } else if (activeTab === 'connected') {
      return matchesSearch && integration.status === 'connected';
    } else if (activeTab === 'popular') {
      return matchesSearch && integration.popular;
    } else {
      return matchesSearch && integration.category === activeTab;
    }
  });

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Integrations</h1>
        <Button variant="primary">
          <FaPlus className="me-2" /> Request New Integration
        </Button>
      </div>

      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              placeholder="Search integrations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={6} className="d-flex justify-content-end">
          <Button variant="outline-secondary">
            <FaFilter className="me-2" /> Filter
          </Button>
        </Col>
      </Row>

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="all" title="All Integrations" />
        <Tab eventKey="connected" title="Connected" />
        <Tab eventKey="popular" title="Popular" />
        <Tab eventKey="email" title="Email Marketing" />
        <Tab eventKey="payment" title="Payment" />
        <Tab eventKey="analytics" title="Analytics" />
        <Tab eventKey="automation" title="Automation" />
      </Tabs>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading integrations...</p>
        </div>
      ) : filteredIntegrations.length > 0 ? (
        <Row>
          {filteredIntegrations.map((integration) => (
            <Col lg={4} md={6} className="mb-4" key={integration.id}>
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <div className="d-flex align-items-center mb-3">
                    <div className="integration-icon me-3 fs-1">{integration.icon}</div>
                    <div>
                      <Card.Title>{integration.name}</Card.Title>
                      {integration.status === 'connected' && (
                        <Badge bg="success">
                          <FaCheck className="me-1" /> Connected
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Card.Text>{integration.description}</Card.Text>
                </Card.Body>
                <Card.Footer className="bg-white border-top-0">
                  <div className="d-flex justify-content-between">
                    <Button 
                      variant={integration.status === 'connected' ? "outline-primary" : "primary"} 
                      className="w-100 me-2"
                    >
                      {integration.status === 'connected' ? 'Manage' : 'Connect'}
                    </Button>
                    <Button variant="outline-secondary">
                      <FaExternalLinkAlt />
                    </Button>
                  </div>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <div className="text-center py-5">
          <div className="mb-4">
            <img 
              src="https://picsum.photos/150" 
              alt="No integrations" 
              style={{ opacity: 0.5 }}
            />
          </div>
          <h3>No integrations found</h3>
          <p className="text-muted">
            {searchTerm ? 
              `No integrations match "${searchTerm}". Try a different search term.` : 
              "No integrations available in this category."}
          </p>
        </div>
      )}
    </Container>
  );
};

export default IntegrationsPage;
