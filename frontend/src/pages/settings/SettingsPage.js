import React, { useState } from 'react';
import { Container, Row, Col, Card, Nav, Tab, Form, Button, Alert } from 'react-bootstrap';
import './SettingsPage.css';

const SettingsPage = () => {
  const [activeKey, setActiveKey] = useState('general');
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Show success message
  const showSuccessMessage = () => {
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  return (
    <Container className="settings-page py-4">
      <h1 className="page-title mb-4">Settings</h1>
      
      {saveSuccess && (
        <Alert variant="success" className="mb-4">
          Settings saved successfully!
        </Alert>
      )}
      
      <Tab.Container activeKey={activeKey} onSelect={setActiveKey}>
        <Row>
          <Col md={3} lg={2} className="mb-4">
            <Card className="settings-sidebar">
              <Card.Body className="p-0">
                <Nav variant="pills" className="flex-column">
                  <Nav.Item>
                    <Nav.Link eventKey="general">General</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="profile">Profile</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="notifications">Notifications</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="security">Security</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="billing">Billing</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="integrations">Integrations</Nav.Link>
                  </Nav.Item>
                </Nav>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={9} lg={10}>
            <Card>
              <Card.Body>
                <Tab.Content>
                  <Tab.Pane eventKey="general">
                    <h4 className="mb-4">General Settings</h4>
                    <Form>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Site Name</Form.Label>
                            <Form.Control type="text" defaultValue="Course Funnels" />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Site URL</Form.Label>
                            <Form.Control type="text" defaultValue="https://coursefunnels.com" />
                          </Form.Group>
                        </Col>
                      </Row>
                      
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Admin Email</Form.Label>
                            <Form.Control type="email" defaultValue="admin@coursefunnels.com" />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Timezone</Form.Label>
                            <Form.Select defaultValue="UTC">
                              <option value="UTC">UTC</option>
                              <option value="America/New_York">Eastern Time (ET)</option>
                              <option value="America/Chicago">Central Time (CT)</option>
                              <option value="America/Denver">Mountain Time (MT)</option>
                              <option value="America/Los_Angeles">Pacific Time (PT)</option>
                            </Form.Select>
                          </Form.Group>
                        </Col>
                      </Row>
                      
                      <Form.Group className="mb-3">
                        <Form.Label>Date Format</Form.Label>
                        <div>
                          <Form.Check
                            inline
                            type="radio"
                            id="date-format-1"
                            name="dateFormat"
                            label="MM/DD/YYYY"
                            defaultChecked
                          />
                          <Form.Check
                            inline
                            type="radio"
                            id="date-format-2"
                            name="dateFormat"
                            label="DD/MM/YYYY"
                          />
                          <Form.Check
                            inline
                            type="radio"
                            id="date-format-3"
                            name="dateFormat"
                            label="YYYY-MM-DD"
                          />
                        </div>
                      </Form.Group>
                      
                      <Form.Group className="mb-3">
                        <Form.Label>Language</Form.Label>
                        <Form.Select defaultValue="en">
                          <option value="en">English</option>
                          <option value="es">Spanish</option>
                          <option value="fr">French</option>
                          <option value="de">German</option>
                          <option value="pt">Portuguese</option>
                        </Form.Select>
                      </Form.Group>
                      
                      <div className="d-flex justify-content-end">
                        <Button variant="primary" onClick={showSuccessMessage}>
                          Save Changes
                        </Button>
                      </div>
                    </Form>
                  </Tab.Pane>
                  
                  <Tab.Pane eventKey="profile">
                    <h4 className="mb-4">Profile Settings</h4>
                    <Form>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>First Name</Form.Label>
                            <Form.Control type="text" defaultValue="John" />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Last Name</Form.Label>
                            <Form.Control type="text" defaultValue="Doe" />
                          </Form.Group>
                        </Col>
                      </Row>
                      
                      <Form.Group className="mb-3">
                        <Form.Label>Email Address</Form.Label>
                        <Form.Control type="email" defaultValue="john.doe@example.com" />
                      </Form.Group>
                      
                      <Form.Group className="mb-3">
                        <Form.Label>Bio</Form.Label>
                        <Form.Control as="textarea" rows={3} defaultValue="Course creator and digital marketing expert." />
                      </Form.Group>
                      
                      <Form.Group className="mb-3">
                        <Form.Label>Profile Picture</Form.Label>
                        <Form.Control type="file" />
                      </Form.Group>
                      
                      <div className="d-flex justify-content-end">
                        <Button variant="primary" onClick={showSuccessMessage}>
                          Save Changes
                        </Button>
                      </div>
                    </Form>
                  </Tab.Pane>
                  
                  <Tab.Pane eventKey="notifications">
                    <h4 className="mb-4">Notification Settings</h4>
                    <Form>
                      <h5 className="mb-3">Email Notifications</h5>
                      
                      <Form.Group className="mb-3">
                        <Form.Check
                          type="checkbox"
                          id="notify-sales"
                          label="New sales"
                          defaultChecked
                        />
                      </Form.Group>
                      
                      <Form.Group className="mb-3">
                        <Form.Check
                          type="checkbox"
                          id="notify-comments"
                          label="New comments"
                          defaultChecked
                        />
                      </Form.Group>
                      
                      <Form.Group className="mb-3">
                        <Form.Check
                          type="checkbox"
                          id="notify-students"
                          label="New student enrollments"
                          defaultChecked
                        />
                      </Form.Group>
                      
                      <Form.Group className="mb-3">
                        <Form.Check
                          type="checkbox"
                          id="notify-reviews"
                          label="New course reviews"
                          defaultChecked
                        />
                      </Form.Group>
                      
                      <h5 className="mb-3 mt-4">System Notifications</h5>
                      
                      <Form.Group className="mb-3">
                        <Form.Check
                          type="checkbox"
                          id="notify-updates"
                          label="System updates"
                          defaultChecked
                        />
                      </Form.Group>
                      
                      <Form.Group className="mb-3">
                        <Form.Check
                          type="checkbox"
                          id="notify-marketing"
                          label="Marketing tips and news"
                          defaultChecked
                        />
                      </Form.Group>
                      
                      <div className="d-flex justify-content-end">
                        <Button variant="primary" onClick={showSuccessMessage}>
                          Save Changes
                        </Button>
                      </div>
                    </Form>
                  </Tab.Pane>
                  
                  <Tab.Pane eventKey="security">
                    <h4 className="mb-4">Security Settings</h4>
                    <Form>
                      <h5 className="mb-3">Change Password</h5>
                      
                      <Form.Group className="mb-3">
                        <Form.Label>Current Password</Form.Label>
                        <Form.Control type="password" />
                      </Form.Group>
                      
                      <Form.Group className="mb-3">
                        <Form.Label>New Password</Form.Label>
                        <Form.Control type="password" />
                      </Form.Group>
                      
                      <Form.Group className="mb-4">
                        <Form.Label>Confirm New Password</Form.Label>
                        <Form.Control type="password" />
                      </Form.Group>
                      
                      <h5 className="mb-3 mt-4">Two-Factor Authentication</h5>
                      
                      <Form.Group className="mb-3">
                        <Form.Check
                          type="checkbox"
                          id="enable-2fa"
                          label="Enable two-factor authentication"
                        />
                      </Form.Group>
                      
                      <div className="d-flex justify-content-end">
                        <Button variant="primary" onClick={showSuccessMessage}>
                          Save Changes
                        </Button>
                      </div>
                    </Form>
                  </Tab.Pane>
                  
                  <Tab.Pane eventKey="billing">
                    <h4 className="mb-4">Billing Settings</h4>
                    <p>Manage your subscription and payment methods.</p>
                    
                    <div className="d-flex justify-content-end">
                      <Button variant="primary" onClick={showSuccessMessage}>
                        Save Changes
                      </Button>
                    </div>
                  </Tab.Pane>
                  
                  <Tab.Pane eventKey="integrations">
                    <h4 className="mb-4">Integrations</h4>
                    <p>Connect your account with external services.</p>
                    
                    <div className="d-flex justify-content-end">
                      <Button variant="primary" onClick={showSuccessMessage}>
                        Save Changes
                      </Button>
                    </div>
                  </Tab.Pane>
                </Tab.Content>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Tab.Container>
    </Container>
  );
};

export default SettingsPage;
