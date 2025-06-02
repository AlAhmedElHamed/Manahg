import React, { useState } from 'react';
import { Container, Row, Col, Card, Nav, Tab, Button } from 'react-bootstrap';
import { FaKey, FaLock, FaPlug, FaCode, FaBook, FaChartLine } from 'react-icons/fa';
import APIKeyManager from './APIKeyManager';
import OAuthClientManager from './OAuthClientManager';
import WebhookManager from './WebhookManager';
import CustomEndpointBuilder from './CustomEndpointBuilder';
import APIDocumentation from './APIDocumentation';
import APIUsageStats from './APIUsageStats';
import './APIManagement.css';

const APIIntegrationDashboard = () => {
  const [activeKey, setActiveKey] = useState('api-keys');

  return (
    <Container fluid className="api-integration-dashboard py-4">
      <Row className="mb-4">
        <Col>
          <h1 className="page-title">API & Integrations</h1>
          <p className="text-muted">
            Manage your API keys, OAuth clients, webhooks, and custom endpoints to integrate with the CourseFunnels platform.
          </p>
        </Col>
      </Row>

      <Row>
        <Col md={3} lg={2} className="mb-4">
          <Card className="sidebar-nav">
            <Card.Body className="p-0">
              <Nav variant="pills" className="flex-column" activeKey={activeKey} onSelect={(k) => setActiveKey(k)}>
                <Nav.Item>
                  <Nav.Link eventKey="api-keys" className="d-flex align-items-center">
                    <FaKey className="me-2" /> API Keys
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="oauth-clients" className="d-flex align-items-center">
                    <FaLock className="me-2" /> OAuth Clients
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="webhooks" className="d-flex align-items-center">
                    <FaPlug className="me-2" /> Webhooks
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="custom-endpoints" className="d-flex align-items-center">
                    <FaCode className="me-2" /> Custom Endpoints
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="documentation" className="d-flex align-items-center">
                    <FaBook className="me-2" /> API Documentation
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="usage-stats" className="d-flex align-items-center">
                    <FaChartLine className="me-2" /> Usage Statistics
                  </Nav.Link>
                </Nav.Item>
              </Nav>
            </Card.Body>
          </Card>

          <Card className="mt-4">
            <Card.Body>
              <h5>Need Help?</h5>
              <p className="small">
                Check out our comprehensive API documentation or contact our support team for assistance with integrations.
              </p>
              <Button variant="outline-primary" size="sm" block href="/support" className="w-100">
                Contact Support
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={9} lg={10}>
          <Tab.Content>
            <Tab.Pane active={activeKey === 'api-keys'}>
              <APIKeyManager />
            </Tab.Pane>
            <Tab.Pane active={activeKey === 'oauth-clients'}>
              <OAuthClientManager />
            </Tab.Pane>
            <Tab.Pane active={activeKey === 'webhooks'}>
              <WebhookManager />
            </Tab.Pane>
            <Tab.Pane active={activeKey === 'custom-endpoints'}>
              <CustomEndpointBuilder />
            </Tab.Pane>
            <Tab.Pane active={activeKey === 'documentation'}>
              <APIDocumentation />
            </Tab.Pane>
            <Tab.Pane active={activeKey === 'usage-stats'}>
              <APIUsageStats />
            </Tab.Pane>
          </Tab.Content>
        </Col>
      </Row>
    </Container>
  );
};

export default APIIntegrationDashboard;
