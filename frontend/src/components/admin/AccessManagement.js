import React, {useState, lazy, Suspense, useCallback} from 'react';
import { Container, Nav, Tab, Row, Col, Card, Spinner } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserShield, faLock, faClipboardList, faChartLine } from '@fortawesome/free-solid-svg-icons';

// Use lazy loading to avoid circular dependencies
const RoleManagement = lazy(() => import('./RoleManagement'));
const PermissionManagement = lazy(() => import('./PermissionManagement'));
const AuditLogViewer = lazy(() => import('./AuditLogViewer'));
const AccessAnalytics = lazy(() => import('./AccessAnalytics'));

const AccessManagement = () => {
  const [activeKey, setActiveKey] = useState('roles');

  return (
    <Container fluid className="py-4">
      <h1 className="h3 mb-4 text-gray-800">Access Management</h1>
      
      <Row className="mb-4">
        <Col md={3} lg={3} xl={3} className="mb-4">
          <Card className="shadow h-100">
            <Card.Header className="py-3">
              <h6 className="m-0 font-weight-bold text-primary">Management Menu</h6>
            </Card.Header>
            <Card.Body className="p-0">
              <Nav variant="pills" className="flex-column" activeKey={activeKey} onSelect={(k) => setActiveKey(k)}>
                <Nav.Item>
                  <Nav.Link eventKey="roles" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faUserShield} className="me-2" />
                    Role Management
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="permissions" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faLock} className="me-2" />
                    Permission Management
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="audit" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faClipboardList} className="me-2" />
                    Audit Logs
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="analytics" className="rounded-0">
                    <FontAwesomeIcon icon={faChartLine} className="me-2" />
                    Access Analytics
                  </Nav.Link>
                </Nav.Item>
              </Nav>
            </Card.Body>
          </Card>
          
          <Card className="shadow mt-4">
            <Card.Header className="py-3">
              <h6 className="m-0 font-weight-bold text-primary">Quick Help</h6>
            </Card.Header>
            <Card.Body>
              <h5>Role Management</h5>
              <p className="small">Manage user roles and assign them to users. Each role comes with a set of default permissions.</p>
              
              <h5>Permission Management</h5>
              <p className="small">Create and manage custom permissions. Map permissions to subscription tiers.</p>
              
              <h5>Audit Logs</h5>
              <p className="small">View a history of all role and permission changes made in the system.</p>
              
              <h5>Access Analytics</h5>
              <p className="small">View analytics about role distribution and permission usage across your user base.</p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={9} lg={9} xl={9}>
          <Tab.Content>
            <Tab.Pane eventKey="roles" active={activeKey === 'roles'}>
              <Suspense fallback={<div className="text-center p-5"><Spinner animation="border" /></div>}>
                <RoleManagement />
              </Suspense>
            </Tab.Pane>
            <Tab.Pane eventKey="permissions" active={activeKey === 'permissions'}>
              <Suspense fallback={<div className="text-center p-5"><Spinner animation="border" /></div>}>
                <PermissionManagement />
              </Suspense>
            </Tab.Pane>
            <Tab.Pane eventKey="audit" active={activeKey === "audit"}>
              <Suspense fallback={<div className="text-center p-5"><Spinner animation="border" /></div>}>
                <AuditLogViewer />
              </Suspense>
            </Tab.Pane>
            <Tab.Pane eventKey="analytics" active={activeKey === 'analytics'}>
              <Suspense fallback={<div className="text-center p-5"><Spinner animation="border" /></div>}>
                <AccessAnalytics />
              </Suspense>
            </Tab.Pane>
          </Tab.Content>
        </Col>
      </Row>
    </Container>
  );
};

// No placeholder components needed as we're using the actual components

export default AccessManagement;
