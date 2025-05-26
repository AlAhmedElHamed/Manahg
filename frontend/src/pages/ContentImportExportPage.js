import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Container, Row, Col, Card, Tabs, Tab, Alert, Button } from 'react-bootstrap';
import { FaFileImport, FaFileExport, FaHistory, FaInfoCircle } from 'react-icons/fa';
import ContentImportForm from '../components/content/ContentImportForm';
import ContentExportForm from '../components/content/ContentExportForm';
import ImportExportJobsList from '../components/content/ImportExportJobsList';
import contentImportExportService from '../services/content-import-export.service';

/**
 * Content Import/Export Page
 * 
 * Allows instructors to import and export course content in bulk.
 * Includes forms for import and export, as well as a history of jobs.
 */
const ContentImportExportPage = () => {
  const [activeTab, setActiveTab] = useState('import');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Load jobs on initial render and when refreshTrigger changes
  useEffect(() => {
    const loadJobs = async () => {
      try {
        setLoading(true);
        const response = await contentImportExportService.getUserJobs();
        setJobs(response.jobs);
        setLoading(false);
      } catch (err) {
        console.error('Error loading jobs:', err);
        setError('Failed to load import/export history. Please try again.');
        setLoading(false);
      }
    };

    loadJobs();
  }, [refreshTrigger]);

  // Handle job creation (both import and export)
  const handleJobCreated = (jobId) => {
    // Refresh the jobs list
    setRefreshTrigger(prev => prev + 1);
    
    // Switch to the history tab
    setActiveTab('history');
  };

  // Handle job deletion
  const handleJobDeleted = () => {
    // Refresh the jobs list
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <>
      <Helmet>
        <title>Content Import/Export | CourseFunnels</title>
        <meta name="description" content="Import and export course content in bulk" />
      </Helmet>

      <Container fluid className="p-4">
        <Row className="mb-4">
          <Col>
            <h1 className="h3 mb-2">Content Import/Export</h1>
            <p className="text-muted">
              Import and export course content in bulk, making it easy to migrate content or create courses from templates.
            </p>
          </Col>
        </Row>

        {error && (
          <Row className="mb-4">
            <Col>
              <Alert variant="danger" dismissible onClose={() => setError(null)}>
                {error}
              </Alert>
            </Col>
          </Row>
        )}

        <Row>
          <Col>
            <Card>
              <Card.Body>
                <Tabs
                  activeKey={activeTab}
                  onSelect={(key) => setActiveTab(key)}
                  className="mb-4"
                >
                  <Tab eventKey="import" title={<><FaFileImport className="me-2" /> Import Content</>}>
                    <ContentImportForm onImportCreated={handleJobCreated} />
                  </Tab>
                  
                  <Tab eventKey="export" title={<><FaFileExport className="me-2" /> Export Content</>}>
                    <ContentExportForm onExportCreated={handleJobCreated} />
                  </Tab>
                  
                  <Tab eventKey="history" title={<><FaHistory className="me-2" /> Job History</>}>
                    <ImportExportJobsList 
                      jobs={jobs} 
                      loading={loading} 
                      onJobDeleted={handleJobDeleted} 
                      onRefresh={() => setRefreshTrigger(prev => prev + 1)} 
                    />
                  </Tab>
                </Tabs>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row className="mt-4">
          <Col>
            <Card>
              <Card.Header>
                <h5 className="mb-0">About Content Import/Export</h5>
              </Card.Header>
              <Card.Body>
                <div className="d-flex mb-3">
                  <div className="me-3">
                    <FaInfoCircle size={24} className="text-primary" />
                  </div>
                  <div>
                    <h6>Import Content</h6>
                    <p className="text-muted mb-0">
                      Import course content from JSON, CSV, or ZIP files. You can import entire courses, modules, or individual lessons.
                    </p>
                  </div>
                </div>
                
                <div className="d-flex mb-3">
                  <div className="me-3">
                    <FaInfoCircle size={24} className="text-primary" />
                  </div>
                  <div>
                    <h6>Export Content</h6>
                    <p className="text-muted mb-0">
                      Export your courses, modules, or lessons to JSON, CSV, or ZIP files. You can include media files, quizzes, and other content.
                    </p>
                  </div>
                </div>
                
                <div className="d-flex">
                  <div className="me-3">
                    <FaInfoCircle size={24} className="text-primary" />
                  </div>
                  <div>
                    <h6>Supported Formats</h6>
                    <p className="text-muted mb-0">
                      <strong>JSON</strong>: Best for preserving all content structure and metadata.<br />
                      <strong>CSV</strong>: Good for simple content or editing in spreadsheet applications.<br />
                      <strong>ZIP</strong>: Includes all content and media files in a single package.
                    </p>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default ContentImportExportPage;
