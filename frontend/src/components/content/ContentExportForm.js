import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Card, Alert } from 'react-bootstrap';
import { FaFileExport, FaSpinner, FaExclamationTriangle, FaCheck } from 'react-icons/fa';
import contentImportExportService from '../../services/content-import-export.service';
import courseService from '../../services/course.service';

/**
 * Content Export Form Component
 * 
 * Allows instructors to export course content in various formats.
 */
const ContentExportForm = ({ onExportCreated }) => {
  const [courseId, setCourseId] = useState('');
  const [contentType, setContentType] = useState('all');
  const [format, setFormat] = useState('json');
  const [includeMedia, setIncludeMedia] = useState(true);
  const [includeQuizzes, setIncludeQuizzes] = useState(true);
  const [includeStudentData, setIncludeStudentData] = useState(false);
  const [includeAnalytics, setIncludeAnalytics] = useState(false);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Load user's courses on initial render
  useEffect(() => {
    const loadCourses = async () => {
      try {
        const response = await courseService.getInstructorCourses();
        setCourses(response.data.courses || []);
        
        // Set default course if available
        if (response.data.courses && response.data.courses.length > 0) {
          setCourseId(response.data.courses[0]._id);
        }
      } catch (err) {
        console.error('Error loading courses:', err);
        setError('Failed to load courses. Please try again.');
      }
    };

    loadCourses();
  }, []);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!courseId) {
      setError('Please select a course to export.');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      const response = await contentImportExportService.exportContent({
        courseId,
        contentType,
        format,
        includeMedia,
        includeQuizzes,
        includeStudentData,
        includeAnalytics
      });
      
      setSuccess('Export job created successfully. You can view its progress in the Job History tab.');
      setLoading(false);
      
      // Notify parent component
      if (onExportCreated) {
        onExportCreated(response.jobId);
      }
    } catch (err) {
      console.error('Error exporting content:', err);
      setError(err.response?.data?.message || 'Failed to export content. Please try again.');
      setLoading(false);
    }
  };

  return (
    <Card className="mb-4 border-0">
      <Card.Body>
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            <FaExclamationTriangle className="me-2" />
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert variant="success" dismissible onClose={() => setSuccess(null)}>
            <FaCheck className="me-2" />
            {success}
          </Alert>
        )}
        
        <Form onSubmit={handleSubmit}>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group controlId="course-select">
                <Form.Label>Select Course</Form.Label>
                <Form.Select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  disabled={loading}
                  required
                >
                  <option value="">Select a course</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.title}
                    </option>
                  ))}
                </Form.Select>
                <Form.Text className="text-muted">
                  Select the course you want to export
                </Form.Text>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group controlId="content-type">
                <Form.Label>Content Type</Form.Label>
                <Form.Select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  disabled={loading}
                >
                  <option value="all">Complete Course Structure</option>
                  <option value="course">Course Only</option>
                  <option value="module">Modules Only</option>
                  <option value="lesson">Lessons Only</option>
                </Form.Select>
                <Form.Text className="text-muted">
                  Select what content to include in the export
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>
          
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group controlId="export-format">
                <Form.Label>Export Format</Form.Label>
                <Form.Select
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  disabled={loading}
                >
                  <option value="json">JSON</option>
                  <option value="csv">CSV</option>
                  <option value="zip">ZIP (with media files)</option>
                </Form.Select>
                <Form.Text className="text-muted">
                  Select the format for the exported content
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>
          
          <Row className="mb-3">
            <Col md={12}>
              <Card className="bg-light">
                <Card.Body>
                  <Card.Title className="h6">Export Options</Card.Title>
                  <Row>
                    <Col md={6}>
                      <Form.Group controlId="include-media">
                        <Form.Check
                          type="checkbox"
                          label="Include media files"
                          checked={includeMedia}
                          onChange={(e) => setIncludeMedia(e.target.checked)}
                          disabled={loading || format !== 'zip'}
                          className="mb-2"
                        />
                        <Form.Text className="text-muted d-block">
                          Include media files in the export (ZIP format only)
                        </Form.Text>
                      </Form.Group>
                    </Col>
                    
                    <Col md={6}>
                      <Form.Group controlId="include-quizzes">
                        <Form.Check
                          type="checkbox"
                          label="Include quizzes and assessments"
                          checked={includeQuizzes}
                          onChange={(e) => setIncludeQuizzes(e.target.checked)}
                          disabled={loading}
                          className="mb-2"
                        />
                        <Form.Text className="text-muted d-block">
                          Include quizzes and assessments in the export
                        </Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>
                  
                  <Row className="mt-2">
                    <Col md={6}>
                      <Form.Group controlId="include-student-data">
                        <Form.Check
                          type="checkbox"
                          label="Include student data"
                          checked={includeStudentData}
                          onChange={(e) => setIncludeStudentData(e.target.checked)}
                          disabled={loading}
                          className="mb-2"
                        />
                        <Form.Text className="text-muted d-block">
                          Include student enrollment and progress data
                        </Form.Text>
                      </Form.Group>
                    </Col>
                    
                    <Col md={6}>
                      <Form.Group controlId="include-analytics">
                        <Form.Check
                          type="checkbox"
                          label="Include analytics data"
                          checked={includeAnalytics}
                          onChange={(e) => setIncludeAnalytics(e.target.checked)}
                          disabled={loading}
                          className="mb-2"
                        />
                        <Form.Text className="text-muted d-block">
                          Include analytics and engagement data
                        </Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <div className="d-flex justify-content-end">
            <Button 
              variant="primary" 
              type="submit" 
              disabled={loading || !courseId}
              className="d-flex align-items-center"
            >
              {loading ? (
                <>
                  <FaSpinner className="me-2 fa-spin" /> Exporting...
                </>
              ) : (
                <>
                  <FaFileExport className="me-2" /> Export Content
                </>
              )}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default ContentExportForm;
