import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { FaWifi, FaDownload, FaSync, FaInfoCircle } from 'react-icons/fa';
import OfflineContentManager from '../components/offline/OfflineContentManager';

/**
 * Offline Content Page
 * 
 * Displays the offline content manager and provides information about
 * offline access features for students.
 */
const OfflineContentPage = () => {
  return (
    <>
      <Helmet>
        <title>Offline Content | CourseFunnels</title>
        <meta name="description" content="Manage your offline content to access courses without an internet connection." />
      </Helmet>

      <Container fluid className="p-4">
        <Row className="mb-4">
          <Col>
            <h1 className="h3 mb-2">Offline Content</h1>
            <p className="text-muted">
              Download your course content to access it without an internet connection.
            </p>
          </Col>
        </Row>

        <Row className="mb-4">
          <Col lg={8}>
            <OfflineContentManager />
          </Col>
          
          <Col lg={4}>
            <Card className="mb-4">
              <Card.Header>
                <h5 className="mb-0">How Offline Access Works</h5>
              </Card.Header>
              <Card.Body>
                <div className="d-flex align-items-center mb-3">
                  <div className="me-3">
                    <FaDownload size={24} className="text-primary" />
                  </div>
                  <div>
                    <h6 className="mb-1">Download Content</h6>
                    <p className="text-muted mb-0 small">
                      Download courses, modules, or individual lessons for offline access.
                    </p>
                  </div>
                </div>
                
                <div className="d-flex align-items-center mb-3">
                  <div className="me-3">
                    <FaWifi size={24} className="text-primary" />
                  </div>
                  <div>
                    <h6 className="mb-1">Access Anywhere</h6>
                    <p className="text-muted mb-0 small">
                      Learn on the go, even without an internet connection.
                    </p>
                  </div>
                </div>
                
                <div className="d-flex align-items-center">
                  <div className="me-3">
                    <FaSync size={24} className="text-primary" />
                  </div>
                  <div>
                    <h6 className="mb-1">Automatic Sync</h6>
                    <p className="text-muted mb-0 small">
                      Your progress is automatically synced when you reconnect to the internet.
                    </p>
                  </div>
                </div>
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Header>
                <h5 className="mb-0">Tips for Offline Learning</h5>
              </Card.Header>
              <Card.Body>
                <ul className="list-unstyled mb-0">
                  <li className="mb-3">
                    <div className="d-flex">
                      <div className="me-2">
                        <FaInfoCircle className="text-primary" />
                      </div>
                      <p className="mb-0 small">
                        <strong>Download on Wi-Fi:</strong> To save mobile data, download content when connected to Wi-Fi.
                      </p>
                    </div>
                  </li>
                  <li className="mb-3">
                    <div className="d-flex">
                      <div className="me-2">
                        <FaInfoCircle className="text-primary" />
                      </div>
                      <p className="mb-0 small">
                        <strong>Check Storage Space:</strong> Make sure you have enough storage space on your device.
                      </p>
                    </div>
                  </li>
                  <li>
                    <div className="d-flex">
                      <div className="me-2">
                        <FaInfoCircle className="text-primary" />
                      </div>
                      <p className="mb-0 small">
                        <strong>Sync Regularly:</strong> Connect to the internet periodically to sync your progress.
                      </p>
                    </div>
                  </li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default OfflineContentPage;
