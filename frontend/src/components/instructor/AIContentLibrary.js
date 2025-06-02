import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Button, Badge, 
  Pagination, Form, InputGroup, Spinner, Alert,
  Modal, Tabs, Tab, Dropdown
} from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './InstructorTools.css';

const AIContentLibrary = () => {
  const { currentUser } = useAuth();
  
  // State for content library
  const [contentItems, setContentItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  
  // State for filtering
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // State for content detail modal
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);
  const [contentRating, setContentRating] = useState(0);
  const [contentFeedback, setContentFeedback] = useState('');
  
  // State for apply content modal
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [targetType, setTargetType] = useState('course');
  const [targetOptions, setTargetOptions] = useState([]);
  const [selectedTargetId, setSelectedTargetId] = useState('');
  const [targetField, setTargetField] = useState('');
  const [loadingTargets, setLoadingTargets] = useState(false);
  const [applyLoading, setApplyLoading] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState('');
  
  // Fetch content library
  useEffect(() => {
    fetchContentLibrary();
  }, [currentPage, filterType, filterStatus]);
  
  const fetchContentLibrary = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Build query parameters
      const params = {
        page: currentPage,
        limit: 9
      };
      
      if (filterType) {
        params.type = filterType;
      }
      
      if (filterStatus) {
        params.status = filterStatus;
      }
      
      const response = await axios.get('/api/ai', { params });
      
      setContentItems(response.data.aiContent);
      setTotalPages(response.data.totalPages);
      setTotalCount(response.data.totalCount);
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching AI content library:', err);
      setError('Failed to load content library. Please try again.');
      setLoading(false);
    }
  };
  
  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };
  
  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    // Implement search functionality
    // This would typically filter the content items based on the search term
    console.log('Searching for:', searchTerm);
  };
  
  // Open content detail modal
  const openContentDetail = (content) => {
    setSelectedContent(content);
    setContentRating(content.rating || 0);
    setContentFeedback(content.feedback || '');
    setShowDetailModal(true);
  };
  
  // Handle rating change
  const handleRatingChange = async (rating) => {
    setContentRating(rating);
    
    try {
      await axios.put(`/api/ai/${selectedContent._id}`, {
        rating
      });
      
      // Update content item in the list
      const updatedItems = contentItems.map(item => {
        if (item._id === selectedContent._id) {
          return { ...item, rating };
        }
        return item;
      });
      
      setContentItems(updatedItems);
      setSelectedContent({ ...selectedContent, rating });
    } catch (err) {
      console.error('Error updating rating:', err);
    }
  };
  
  // Handle feedback change
  const handleFeedbackSubmit = async () => {
    try {
      await axios.put(`/api/ai/${selectedContent._id}`, {
        feedback: contentFeedback
      });
      
      // Update content item in the list
      const updatedItems = contentItems.map(item => {
        if (item._id === selectedContent._id) {
          return { ...item, feedback: contentFeedback };
        }
        return item;
      });
      
      setContentItems(updatedItems);
      setSelectedContent({ ...selectedContent, feedback: contentFeedback });
    } catch (err) {
      console.error('Error updating feedback:', err);
    }
  };
  
  // Delete content item
  const handleDeleteContent = async () => {
    if (!window.confirm('Are you sure you want to delete this content?')) {
      return;
    }
    
    try {
      await axios.delete(`/api/ai/${selectedContent._id}`);
      
      // Remove item from the list
      const updatedItems = contentItems.filter(item => item._id !== selectedContent._id);
      setContentItems(updatedItems);
      
      // Close modal
      setShowDetailModal(false);
    } catch (err) {
      console.error('Error deleting content:', err);
    }
  };
  
  // Open apply content modal
  const openApplyContentModal = (content) => {
    setSelectedContent(content);
    setShowApplyModal(true);
    setTargetType('course');
    setSelectedTargetId('');
    setTargetField('');
    setApplyError('');
    setApplySuccess('');
    
    // Fetch target options based on the initial target type
    fetchTargetOptions('course');
  };
  
  // Fetch target options based on target type
  const fetchTargetOptions = async (type) => {
    setLoadingTargets(true);
    
    try {
      let response;
      
      switch (type) {
        case 'course':
          response = await axios.get('/api/courses/instructor');
          setTargetOptions(response.data.courses);
          break;
        case 'lesson':
          if (selectedTargetId) {
            response = await axios.get(`/api/courses/${selectedTargetId}/lessons`);
            setTargetOptions(response.data.lessons);
          } else {
            setTargetOptions([]);
          }
          break;
        case 'quiz':
          if (selectedTargetId) {
            response = await axios.get(`/api/courses/${selectedTargetId}/quizzes`);
            setTargetOptions(response.data.quizzes);
          } else {
            setTargetOptions([]);
          }
          break;
        case 'assignment':
          if (selectedTargetId) {
            response = await axios.get(`/api/courses/${selectedTargetId}/assignments`);
            setTargetOptions(response.data.assignments);
          } else {
            setTargetOptions([]);
          }
          break;
        default:
          setTargetOptions([]);
      }
    } catch (err) {
      console.error('Error fetching target options:', err);
      setTargetOptions([]);
    } finally {
      setLoadingTargets(false);
    }
  };
  
  // Handle target type change
  const handleTargetTypeChange = (type) => {
    setTargetType(type);
    setSelectedTargetId('');
    setTargetField('');
    
    // Fetch target options based on the new target type
    fetchTargetOptions(type);
  };
  
  // Get available fields based on target type
  const getAvailableFields = () => {
    switch (targetType) {
      case 'course':
        return [
          { value: 'description', label: 'Course Description' },
          { value: 'objectives', label: 'Learning Objectives' },
          { value: 'requirements', label: 'Course Requirements' }
        ];
      case 'lesson':
        return [
          { value: 'content', label: 'Lesson Content' },
          { value: 'summary', label: 'Lesson Summary' }
        ];
      case 'quiz':
        return [
          { value: 'description', label: 'Quiz Description' },
          { value: 'questions', label: 'Quiz Questions' }
        ];
      case 'assignment':
        return [
          { value: 'description', label: 'Assignment Description' },
          { value: 'instructions', label: 'Assignment Instructions' }
        ];
      default:
        return [];
    }
  };
  
  // Apply content to target
  const handleApplyContent = async () => {
    if (!selectedContent || !targetType || !selectedTargetId || !targetField) {
      setApplyError('Please select all required fields');
      return;
    }
    
    setApplyLoading(true);
    setApplyError('');
    setApplySuccess('');
    
    try {
      const response = await axios.post(`/api/ai/${selectedContent._id}/apply`, {
        targetType,
        targetId: selectedTargetId,
        field: targetField
      });
      
      setApplySuccess('Content applied successfully!');
      
      // Update content status in the list
      const updatedItems = contentItems.map(item => {
        if (item._id === selectedContent._id) {
          return { ...item, status: 'applied', usageCount: (item.usageCount || 0) + 1 };
        }
        return item;
      });
      
      setContentItems(updatedItems);
      
      // Close modal after a delay
      setTimeout(() => {
        setShowApplyModal(false);
      }, 2000);
    } catch (err) {
      console.error('Error applying content:', err);
      setApplyError(err.response?.data?.message || 'Failed to apply content. Please try again.');
    } finally {
      setApplyLoading(false);
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Get content type badge
  const getContentTypeBadge = (type) => {
    const typeMap = {
      'course_outline': { bg: 'primary', label: 'Course Outline' },
      'lesson_content': { bg: 'info', label: 'Lesson Content' },
      'quiz_questions': { bg: 'warning', label: 'Quiz Questions' },
      'assignment': { bg: 'secondary', label: 'Assignment' },
      'description': { bg: 'dark', label: 'Description' },
      'improvement': { bg: 'success', label: 'Improvement' },
      'summary': { bg: 'info', label: 'Summary' },
      'custom': { bg: 'light', label: 'Custom Content' }
    };
    
    const typeInfo = typeMap[type] || { bg: 'light', label: type };
    
    return (
      <Badge bg={typeInfo.bg} className="content-type-badge">
        {typeInfo.label}
      </Badge>
    );
  };
  
  // Get status badge
  const getStatusBadge = (status) => {
    const statusMap = {
      'draft': { bg: 'secondary', label: 'Draft' },
      'applied': { bg: 'success', label: 'Applied' },
      'archived': { bg: 'dark', label: 'Archived' }
    };
    
    const statusInfo = statusMap[status] || { bg: 'secondary', label: status };
    
    return (
      <Badge bg={statusInfo.bg}>
        {statusInfo.label}
      </Badge>
    );
  };
  
  // Render star rating
  const renderStarRating = (rating, interactive = false) => {
    const stars = [];
    
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <i 
          key={i}
          className={`fas fa-star rating-star ${i <= rating ? '' : 'inactive'}`}
          onClick={interactive ? () => handleRatingChange(i) : undefined}
          style={interactive ? { cursor: 'pointer' } : {}}
        ></i>
      );
    }
    
    return <div className="content-rating">{stars}</div>;
  };
  
  // Render pagination
  const renderPagination = () => {
    const pages = [];
    
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <Pagination.Item 
          key={i} 
          active={i === currentPage}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </Pagination.Item>
      );
    }
    
    return (
      <Pagination className="justify-content-center">
        <Pagination.Prev 
          disabled={currentPage === 1}
          onClick={() => handlePageChange(currentPage - 1)}
        />
        {pages}
        <Pagination.Next 
          disabled={currentPage === totalPages}
          onClick={() => handlePageChange(currentPage + 1)}
        />
      </Pagination>
    );
  };
  
  return (
    <Container className="py-4">
      <h1 className="mb-4">AI Content Library</h1>
      
      <Row className="mb-4">
        <Col md={6}>
          <Form onSubmit={handleSearch}>
            <InputGroup>
              <Form.Control
                type="text"
                placeholder="Search content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Button type="submit" variant="primary">
                <i className="fas fa-search"></i>
              </Button>
            </InputGroup>
          </Form>
        </Col>
        
        <Col md={3}>
          <Form.Select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="">All Content Types</option>
            <option value="course_outline">Course Outline</option>
            <option value="lesson_content">Lesson Content</option>
            <option value="quiz_questions">Quiz Questions</option>
            <option value="assignment">Assignment</option>
            <option value="improvement">Improvement</option>
            <option value="custom">Custom Content</option>
          </Form.Select>
        </Col>
        
        <Col md={3}>
          <Form.Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="applied">Applied</option>
            <option value="archived">Archived</option>
          </Form.Select>
        </Col>
      </Row>
      
      {error && (
        <Alert variant="danger" className="mb-4">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
        </Alert>
      )}
      
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading content library...</p>
        </div>
      ) : contentItems.length === 0 ? (
        <div className="text-center py-5">
          <i className="fas fa-file-alt mb-3" style={{ fontSize: '3rem', color: '#ccc' }}></i>
          <h4>No Content Found</h4>
          <p className="text-muted">
            {filterType || filterStatus ? 
              'No content matches your filters. Try adjusting your filters or create new content.' : 
              'Your AI content library is empty. Start generating content with the AI Content Assistant.'}
          </p>
          <Link to="/instructor/ai-assistant">
            <Button variant="primary">
              <i className="fas fa-magic me-2"></i>
              Generate New Content
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <Row>
            {contentItems.map((content) => (
              <Col md={4} key={content._id} className="mb-4">
                <Card className="content-library-card h-100">
                  <Card.Body>
                    {getContentTypeBadge(content.type)}
                    
                    <Card.Title className="mb-3">{content.title}</Card.Title>
                    
                    <div className="content-meta">
                      <div className="content-meta-item">
                        <i className="far fa-calendar"></i> {formatDate(content.createdAt)}
                      </div>
                      <div className="content-meta-item">
                        {getStatusBadge(content.status)}
                      </div>
                    </div>
                    
                    <div className="content-preview">
                      <p>{content.generatedContent.substring(0, 150)}...</p>
                    </div>
                    
                    <div className="d-flex justify-content-between align-items-center mt-3">
                      {content.rating ? (
                        <div className="content-rating">
                          {renderStarRating(content.rating)}
                        </div>
                      ) : (
                        <div className="text-muted small">Not rated</div>
                      )}
                      
                      <div>
                        <Badge bg="info" className="me-1">
                          <i className="fas fa-sync-alt me-1"></i> 
                          {content.usageCount || 0}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="content-actions mt-3">
                      <Button 
                        variant="outline-primary" 
                        size="sm"
                        onClick={() => openContentDetail(content)}
                      >
                        <i className="fas fa-eye me-1"></i> View
                      </Button>
                      
                      <Button 
                        variant="outline-success" 
                        size="sm"
                        onClick={() => openApplyContentModal(content)}
                      >
                        <i className="fas fa-check-circle me-1"></i> Apply
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
          
          <div className="d-flex justify-content-between align-items-center mt-4">
            <div>
              Showing {contentItems.length} of {totalCount} items
            </div>
            
            {totalPages > 1 && renderPagination()}
          </div>
        </>
      )}
      
      {/* Content Detail Modal */}
      <Modal 
        show={showDetailModal} 
        onHide={() => setShowDetailModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>{selectedContent?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedContent && (
            <Tabs defaultActiveKey="content" id="content-detail-tabs">
              <Tab eventKey="content" title="Content">
                <div className="py-3">
                  <div className="d-flex justify-content-between mb-3">
                    <div>
                      {getContentTypeBadge(selectedContent.type)}
                      {' '}
                      {getStatusBadge(selectedContent.status)}
                    </div>
                    
                    <div className="text-muted">
                      Created: {formatDate(selectedContent.createdAt)}
                    </div>
                  </div>
                  
                  <div className="generated-content mb-4">
                    {selectedContent.generatedContent.split('\n').map((line, index) => (
                      <p key={index}>{line}</p>
                    ))}
                  </div>
                  
                  <div className="d-flex justify-content-between">
                    <Button 
                      variant="outline-primary"
                      onClick={() => {
                        navigator.clipboard.writeText(selectedContent.generatedContent);
                        alert('Content copied to clipboard!');
                      }}
                    >
                      <i className="fas fa-copy me-1"></i> Copy
                    </Button>
                    
                    <Button 
                      variant="outline-success"
                      onClick={() => openApplyContentModal(selectedContent)}
                    >
                      <i className="fas fa-check-circle me-1"></i> Apply
                    </Button>
                  </div>
                </div>
              </Tab>
              
              <Tab eventKey="details" title="Details">
                <div className="py-3">
                  <h5>Prompt</h5>
                  <p className="mb-4">{selectedContent.prompt}</p>
                  
                  {selectedContent.originalContent && (
                    <>
                      <h5>Original Content</h5>
                      <p className="mb-4">{selectedContent.originalContent}</p>
                    </>
                  )}
                  
                  <h5>Parameters</h5>
                  <ul className="mb-4">
                    <li><strong>Model:</strong> {selectedContent.parameters.model}</li>
                    <li><strong>Temperature:</strong> {selectedContent.parameters.temperature}</li>
                    <li><strong>Max Tokens:</strong> {selectedContent.parameters.maxTokens}</li>
                  </ul>
                  
                  {selectedContent.metadata && Object.keys(selectedContent.metadata).length > 0 && (
                    <>
                      <h5>Metadata</h5>
                      <ul className="mb-4">
                        {selectedContent.metadata.targetAudience && (
                          <li><strong>Target Audience:</strong> {selectedContent.metadata.targetAudience}</li>
                        )}
                        {selectedContent.metadata.difficultyLevel && (
                          <li><strong>Difficulty Level:</strong> {selectedContent.metadata.difficultyLevel}</li>
                        )}
                        {selectedContent.metadata.keywords && selectedContent.metadata.keywords.length > 0 && (
                          <li>
                            <strong>Keywords:</strong> {selectedContent.metadata.keywords.join(', ')}
                          </li>
                        )}
                      </ul>
                    </>
                  )}
                </div>
              </Tab>
              
              <Tab eventKey="feedback" title="Feedback">
                <div className="py-3">
                  <Form>
                    <Form.Group className="mb-3">
                      <Form.Label>Rating</Form.Label>
                      <div>
                        {renderStarRating(contentRating, true)}
                      </div>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Feedback</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        value={contentFeedback}
                        onChange={(e) => setContentFeedback(e.target.value)}
                        placeholder="Enter your feedback about this content..."
                      />
                    </Form.Group>
                    
                    <Button 
                      variant="primary"
                      onClick={handleFeedbackSubmit}
                    >
                      Save Feedback
                    </Button>
                  </Form>
                </div>
              </Tab>
            </Tabs>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="danger" 
            onClick={handleDeleteContent}
          >
            <i className="fas fa-trash-alt me-1"></i> Delete
          </Button>
          <Button 
            variant="secondary" 
            onClick={() => setShowDetailModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Apply Content Modal */}
      <Modal 
        show={showApplyModal} 
        onHide={() => setShowApplyModal(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Apply Content</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedContent && (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Content</Form.Label>
                <Form.Control
                  type="text"
                  value={selectedContent.title}
                  disabled
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Target Type</Form.Label>
                <Form.Select
                  value={targetType}
                  onChange={(e) => handleTargetTypeChange(e.target.value)}
                >
                  <option value="course">Course</option>
                  <option value="lesson">Lesson</option>
                  <option value="quiz">Quiz</option>
                  <option value="assignment">Assignment</option>
                </Form.Select>
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Select Target</Form.Label>
                {loadingTargets ? (
                  <div className="text-center py-2">
                    <Spinner animation="border" size="sm" />
                  </div>
                ) : (
                  <Form.Select
                    value={selectedTargetId}
                    onChange={(e) => setSelectedTargetId(e.target.value)}
                    disabled={targetOptions.length === 0}
                  >
                    <option value="">Select {targetType}</option>
                    {targetOptions.map((option) => (
                      <option key={option._id} value={option._id}>
                        {option.title || option.name}
                      </option>
                    ))}
                  </Form.Select>
                )}
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Target Field</Form.Label>
                <Form.Select
                  value={targetField}
                  onChange={(e) => setTargetField(e.target.value)}
                  disabled={!selectedTargetId}
                >
                  <option value="">Select field</option>
                  {getAvailableFields().map((field) => (
                    <option key={field.value} value={field.value}>
                      {field.label}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
              
              {applyError && (
                <Alert variant="danger" className="mb-3">
                  {applyError}
                </Alert>
              )}
              
              {applySuccess && (
                <Alert variant="success" className="mb-3">
                  {applySuccess}
                </Alert>
              )}
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowApplyModal(false)}
          >
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleApplyContent}
            disabled={!selectedTargetId || !targetField || applyLoading}
          >
            {applyLoading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Applying...
              </>
            ) : 'Apply Content'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AIContentLibrary;
