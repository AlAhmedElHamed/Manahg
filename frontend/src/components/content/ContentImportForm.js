import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Card, Alert, ProgressBar } from 'react-bootstrap';
import { FaUpload, FaSpinner, FaExclamationTriangle, FaCheck } from 'react-icons/fa';
import contentImportExportService from '../../services/content-import-export.service';
import courseService from '../../services/course.service';

/**
 * Content Import Form Component
 * 
 * Allows instructors to upload files for importing course content.
 */
const ContentImportForm = ({ onImportCreated }) => {
  const [file, setFile] = useState(null);
  const [contentType, setContentType] = useState('all');
  const [targetCourseId, setTargetCourseId] = useState('');
  const [updateExisting, setUpdateExisting] = useState(false);
  const [skipValidation, setSkipValidation] = useState(false);
  const [includeMedia, setIncludeMedia] = useState(true);
  const [includeQuizzes, setIncludeQuizzes] = useState(true);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Load user's courses on initial render
  useEffect(() => {
    const loadCourses = async () => {
      try {
        const response = await courseService.getInstructorCourses();
        setCourses(response.data.courses || []);
      } catch (err) {
        console.error('Error loading courses:', err);
        setError('Failed to load courses. Please try again.');
      }
    };

    loadCourses();
  }, []);

  // Handle file selection
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setError(null);
    
    // Determine content type from file extension
    if (selectedFile) {
      const fileName = selectedFile.name.toLowerCase();
      if (fileName.endsWith('.csv')) {
        // For CSV files, we need to know what type of content it contains
        setContentType('all');
      } else if (fileName.endsWith('.json') || fileName.endsWith('.zip')) {
        // JSON and ZIP files can contain complete course structure
        setContentType('all');
      }
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select a file to import.');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      setUploadProgress(0);
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('contentType', contentType);
      
      if (targetCourseId) {
        formData.append('targetCourseId', targetCourseId);
      }
      
      formData.append('updateExisting', updateExisting);
      formData.append('skipValidation', skipValidation);
      formData.append('includeMedia', includeMedia);
      formData.append('includeQuizzes', includeQuizzes);
      
      const response = await contentImportExportService.importContent(
        formData,
        (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        }
      );
      
      setSuccess('Import job created successfully. You can view its progress in the Job History tab.');
      setLoading(false);
      setFile(null);
      
      // Reset the file input
      const fileInput = document.getElementById('import-file-input');
      if (fileInput) {
        fileInput.value = '';
      }
      
      // Notify parent component
      if (onImportCreated) {
        onImportCreated(response.jobId);
      }
    } catch (err) {
      console.error('Error importing content:', err);
      setError(err.response?.data?.message || 'Failed to import content. Please try again.');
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
              <Form.Group controlId="import-file-input">
                <Form.Label>Select File to Import</Form.Label>
                <Form.Control
                  type="file"
                  onChange={handleFileChange}
                  accept=".json,.csv,.xml,.zip"
                  disabled={loading}
                />
                <Form.Text className="text-muted">
                  Supported formats: JSON, CSV, and ZIP (up to 50MB)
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
                  Select the type of content contained in the file
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>
          
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group controlId="target-course">
                <Form.Label>Target Course</Form.Label>
                <Form.Select
                  value={targetCourseId}
                  onChange={(e) => setTargetCourseId(e.target.value)}
                  disabled={loading}
                >
                  <option value="">Create New Course</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.title}
                    </option>
                  ))}
                </Form.Select>
                <Form.Text className="text-muted">
                  Select an existing course to update or leave blank to create a new course
                </Form.Text>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group controlId="update-existing">
                <Form.Check
                  type="checkbox"
                  label="Update existing content"
                  checked={updateExisting}
                  onChange={(e) => setUpdateExisting(e.target.checked)}
                  disabled={loading || !targetCourseId}
                  className="mb-2 mt-4"
                />
                <Form.Text className="text-muted d-block">
                  If checked, existing content will be updated. Otherwise, new content will be created.
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>
          
          <Row className="mb-3">
            <Col md={12}>
              <Card className="bg-light">
                <Card.Body>
                  <Card.Title className="h6">Import Options</Card.Title>
                  <Row>
                    <Col md={6}>
                      <Form.Group controlId="skip-validation">
                        <Form.Check
                          type="checkbox"
                          label="Skip validation errors"
                          checked={skipValidation}
                          onChange={(e) => setSkipValidation(e.target.checked)}
                          disabled={loading}
                          className="mb-2"
                        />
                        <Form.Text className="text-muted d-block">
                          Continue import even if some items have validation errors
                        </Form.Text>
                      </Form.Group>
                    </Col>
                    
                    <Col md={6}>
                      <Form.Group controlId="include-media">
                        <Form.Check
                          type="checkbox"
                          label="Include media files"
                          checked={includeMedia}
                          onChange={(e) => setIncludeMedia(e.target.checked)}
                          disabled={loading}
                          className="mb-2"
                        />
                        <Form.Text className="text-muted d-block">
                          Import media files included in the package (ZIP only)
                        </Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>
                  
                  <Row className="mt-2">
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
                          Import quizzes and assessments included in the package
                        </Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          {loading && (
            <div className="mb-3">
              <ProgressBar 
                now={uploadProgress} 
                label={`${uploadProgress}%`} 
                variant="primary" 
                animated 
              />
              <div className="text-center mt-2 text-muted">
                <small>Uploading file... Please wait.</small>
              </div>
            </div>
          )}
          
          <div className="d-flex justify-content-end">
            <Button 
              variant="primary" 
              type="submit" 
              disabled={loading || !file}
              className="d-flex align-items-center"
            >
              {loading ? (
                <>
                  <FaSpinner className="me-2 fa-spin" /> Importing...
                </>
              ) : (
                <>
                  <FaUpload className="me-2" /> Import Content
                </>
              )}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default ContentImportForm;
