import React, { useState, useEffect } from 'react';
import { 
  Card, Button, Badge, Spinner, 
  Alert, Form, InputGroup, Dropdown,
  Modal, ListGroup, OverlayTrigger, Tooltip
} from 'react-bootstrap';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import './ResourceList.css';
 


/**
 * ResourceList Component
 * 
 * Displays a list of resources for a study group
 */
const ResourceList = ({ studyGroupId, isModerator }) => {
  const { currentUser } = useAuth();
  
  // State for resources
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for filtering
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  
  // State for new resource
  const [showNewResourceModal, setShowNewResourceModal] = useState(false);
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    type: 'document',
    url: '',
    file: null
  });
  const [uploadingResource, setUploadingResource] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // State for resource details
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  
  // State for comments
  const [newComment, setNewComment] = useState('');
  const [addingComment, setAddingComment] = useState(false);
  
  // Fetch resources
  useEffect(() => {
    const fetchResources = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await api.get(`/study-groups/${studyGroupId}/resources`);
        setResources(response.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching resources:', err);
        setError(err.response?.data?.message || 'Failed to fetch resources');
        setLoading(false);
      }
    };
    
    fetchResources();
  }, [studyGroupId]);
  
  // Handle file selection
  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setNewResource({
        ...newResource,
        file: e.target.files[0],
        type: 'document'
      });
    }
  };
  
  // Handle creating a new resource
  const handleCreateResource = async () => {
    try {
      setUploadingResource(true);
      setUploadProgress(0);
      
      const formData = new FormData();
      formData.append('title', newResource.title);
      formData.append('description', newResource.description);
      formData.append('type', newResource.type);
      
      if (newResource.type === 'link') {
        formData.append('url', newResource.url);
      } else if (newResource.file) {
        formData.append('file', newResource.file);
      }
      
      const response = await api.post(
        `/study-groups/${studyGroupId}/resources`, 
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
          }
        }
      );
      
      // Add new resource to the list
      setResources([response.data, ...resources]);
      
      // Reset form
      setNewResource({
        title: '',
        description: '',
        type: 'document',
        url: '',
        file: null
      });
      
      // Close modal
      setShowNewResourceModal(false);
      
      setUploadingResource(false);
    } catch (err) {
      console.error('Error creating resource:', err);
      setUploadingResource(false);
    }
  };
  
  // Handle viewing a resource
  const handleViewResource = (resource) => {
    setSelectedResource(resource);
    setShowResourceModal(true);
  };
  
  // Handle downloading a resource
  const handleDownloadResource = async (resourceId) => {
    try {
      window.open(`${process.env.REACT_APP_API_URL || ''}/api/resources/${resourceId}/download`, '_blank');
    } catch (err) {
      console.error('Error downloading resource:', err);
    }
  };
  
  // Handle liking a resource
  const handleLikeResource = async (resourceId) => {
    try {
      const response = await api.post(`/resources/${resourceId}/like`);
      
      // Update resource in the list
      const updatedResources = resources.map(resource => {
        if (resource._id === resourceId) {
          return {
            ...resource,
            likes: response.data.hasLiked 
              ? [...resource.likes, currentUser._id]
              : resource.likes.filter(id => id !== currentUser._id)
          };
        }
        return resource;
      });
      
      setResources(updatedResources);
      
      // Update selected resource if needed
      if (selectedResource && selectedResource._id === resourceId) {
        setSelectedResource({
          ...selectedResource,
          likes: response.data.hasLiked 
            ? [...selectedResource.likes, currentUser._id]
            : selectedResource.likes.filter(id => id !== currentUser._id)
        });
      }
    } catch (err) {
      console.error('Error liking resource:', err);
    }
  };
  
  // Handle adding a comment to a resource
  const handleAddComment = async () => {
    if (!newComment.trim() || !selectedResource) return;
    
    try {
      setAddingComment(true);
      
      const response = await api.post(`/resources/${selectedResource._id}/comments`, {
        content: newComment
      });
      
      // Update selected resource with new comment
      setSelectedResource({
        ...selectedResource,
        comments: [...selectedResource.comments, response.data]
      });
      
      // Update resource in the list
      const updatedResources = resources.map(resource => {
        if (resource._id === selectedResource._id) {
          return {
            ...resource,
            comments: [...resource.comments, response.data]
          };
        }
        return resource;
      });
      
      setResources(updatedResources);
      
      // Reset comment form
      setNewComment('');
      
      setAddingComment(false);
    } catch (err) {
      console.error('Error adding comment:', err);
      setAddingComment(false);
    }
  };
  
  // Handle approving a resource
  const handleApproveResource = async (resourceId) => {
    try {
      const response = await api.post(`/resources/${resourceId}/approve`);
      
      // Update resource in the list
      const updatedResources = resources.map(resource => {
        if (resource._id === resourceId) {
          return response.data;
        }
        return resource;
      });
      
      setResources(updatedResources);
      
      // Update selected resource if needed
      if (selectedResource && selectedResource._id === resourceId) {
        setSelectedResource(response.data);
      }
    } catch (err) {
      console.error('Error approving resource:', err);
    }
  };
  
  // Check if user has liked a resource
  const hasLikedResource = (resource) => {
    return resource.likes && resource.likes.includes(currentUser._id);
  };
  
  // Filter resources based on search term and types
  const getFilteredResources = () => {
    let filtered = [...resources];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(resource => 
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply type filter
    if (filterType) {
      filtered = filtered.filter(resource => resource.type === filterType);
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'most_liked':
        filtered.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
        break;
      case 'most_downloaded':
        filtered.sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0));
        break;
      default:
        break;
    }
    
    return filtered;
  };
  
  // Get resource type icon
  const getResourceTypeIcon = (type) => {
    switch (type) {
      case 'document':
        return 'fas fa-file-alt';
      case 'image':
        return 'fas fa-image';
      case 'video':
        return 'fas fa-video';
      case 'audio':
        return 'fas fa-music';
      case 'link':
        return 'fas fa-link';
      default:
        return 'fas fa-file';
    }
  };
  
  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };
  
  // Show loading spinner when loading resources
  const renderLoading = () => {
    if (loading && resources.length === 0) {
      return (
        <div className="text-center my-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading resources...</p>
        </div>
      );
    }
    return null;
  };
  
  const filteredResources = getFilteredResources();
  
  // Return the component JSX
  return loading && resources.length === 0 ? (
    renderLoading()
  ) : (
    <div className="resource-list">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">Resources</h4>
        
        <Button 
          variant="primary" 
          onClick={() => setShowNewResourceModal(true)}
        >
          <i className="fas fa-plus me-2"></i>
          Add Resource
        </Button>
      </div>
      
      <div className="filter-section mb-4">
        <Card>
          <Card.Body>
            <div className="row">
              <div className="col-md-6 mb-3 mb-md-0">
                <InputGroup>
                  <InputGroup.Text>
                    <i className="fas fa-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    placeholder="Search resources..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </div>
              
              <div className="col-md-3 mb-3 mb-md-0">
                <Form.Select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="document">Documents</option>
                  <option value="image">Images</option>
                  <option value="video">Videos</option>
                  <option value="audio">Audio</option>
                  <option value="link">Links</option>
                </Form.Select>
              </div>
              
              <div className="col-md-3">
                <Form.Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="most_liked">Most Liked</option>
                  <option value="most_downloaded">Most Downloaded</option>
                </Form.Select>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
      
      {error && (
        <Alert variant="danger" className="mb-4">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
        </Alert>
      )}
      
      {filteredResources.length === 0 ? (
        <Alert variant="info">
          <Alert.Heading>No Resources Found</Alert.Heading>
          <p>
            {searchTerm || filterType ? 
              'No resources match your search criteria. Try adjusting your filters.' : 
              'There are no resources in this study group yet. Be the first to add a resource!'}
          </p>
          {(searchTerm || filterType) && (
            <Button 
              variant="outline-primary" 
              onClick={() => {
                setSearchTerm('');
                setFilterType('');
              }}
            >
              Clear Filters
            </Button>
          )}
        </Alert>
      ) : (
        <div className="resource-cards">
          <div className="row">
            {filteredResources.map(resource => (
              <div key={resource._id} className="col-lg-4 col-md-6 mb-4">
                <Card className={`resource-card ${!resource.isApproved ? 'unapproved-card' : ''}`}>
                  <Card.Body>
                    <div className="resource-icon">
                      <i className={getResourceTypeIcon(resource.type)}></i>
                    </div>
                    
                    <h5 className="resource-title">{resource.title}</h5>
                    
                    <p className="resource-description">
                      {resource.description.length > 100 
                        ? `${resource.description.substring(0, 100)}...` 
                        : resource.description}
                    </p>
                    
                    <div className="resource-meta">
                      <div className="meta-item">
                        <i className="fas fa-user me-1"></i>
                        {resource.createdBy?.name || 'Unknown User'}
                      </div>
                      
                      <div className="meta-item">
                        <i className="fas fa-calendar-alt me-1"></i>
                        {new Date(resource.createdAt).toLocaleDateString()}
                      </div>
                      
                      {resource.fileSize && (
                        <div className="meta-item">
                          <i className="fas fa-hdd me-1"></i>
                          {formatFileSize(resource.fileSize)}
                        </div>
                      )}
                    </div>
                    
                    {!resource.isApproved && (
                      <div className="approval-badge">
                        <Badge bg="warning">Pending Approval</Badge>
                      </div>
                    )}
                    
                    <div className="resource-actions mt-3">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => handleViewResource(resource)}
                      >
                        <i className="fas fa-eye me-1"></i>
                        View
                      </Button>
                      
                      {resource.type !== 'link' && (
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => handleDownloadResource(resource._id)}
                        >
                          <i className="fas fa-download me-1"></i>
                          Download
                        </Button>
                      )}
                      
                      {resource.type === 'link' && (
                        <Button
                          variant="outline-success"
                          size="sm"
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <i className="fas fa-external-link-alt me-1"></i>
                          Open Link
                        </Button>
                      )}
                    </div>
                    
                    <div className="resource-stats mt-3">
                      <Button
                        variant={hasLikedResource(resource) ? "primary" : "outline-primary"}
                        size="sm"
                        className="me-2 stat-button"
                        onClick={() => handleLikeResource(resource._id)}
                      >
                        <i className="fas fa-thumbs-up me-1"></i>
                        {resource.likes?.length || 0}
                      </Button>
                      
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        className="me-2 stat-button"
                        onClick={() => handleViewResource(resource)}
                      >
                        <i className="fas fa-comment me-1"></i>
                        {resource.comments?.length || 0}
                      </Button>
                      
                      <OverlayTrigger
                        placement="top"
                        overlay={<Tooltip>Downloads</Tooltip>}
                      >
                        <span className="download-count">
                          <i className="fas fa-download me-1"></i>
                          {resource.downloadCount || 0}
                        </span>
                      </OverlayTrigger>
                      
                      {isModerator && !resource.isApproved && (
                        <Button
                          variant="success"
                          size="sm"
                          className="ms-auto"
                          onClick={() => handleApproveResource(resource._id)}
                        >
                          <i className="fas fa-check me-1"></i>
                          Approve
                        </Button>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* New Resource Modal */}
      <Modal 
        show={showNewResourceModal} 
        onHide={() => setShowNewResourceModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Add New Resource</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter resource title"
                value={newResource.title}
                onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter resource description"
                value={newResource.description}
                onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Resource Type</Form.Label>
              <Form.Select
                value={newResource.type}
                onChange={(e) => setNewResource({ ...newResource, type: e.target.value })}
              >
                <option value="document">Document</option>
                <option value="image">Image</option>
                <option value="video">Video</option>
                <option value="audio">Audio</option>
                <option value="link">External Link</option>
              </Form.Select>
            </Form.Group>
            
            {newResource.type === 'link' ? (
              <Form.Group className="mb-3">
                <Form.Label>URL</Form.Label>
                <Form.Control
                  type="url"
                  placeholder="Enter resource URL"
                  value={newResource.url}
                  onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                  required
                />
              </Form.Group>
            ) : (
              <Form.Group className="mb-3">
                <Form.Label>File</Form.Label>
                <Form.Control
                  type="file"
                  onChange={handleFileChange}
                  required
                />
                <Form.Text className="text-muted">
                  Maximum file size: 10MB
                </Form.Text>
              </Form.Group>
            )}
            
            {uploadingResource && uploadProgress > 0 && (
              <div className="mt-3">
                <p className="mb-1">Uploading: {uploadProgress}%</p>
                <div className="progress">
                  <div 
                    className="progress-bar" 
                    role="progressbar" 
                    style={{ width: `${uploadProgress}%` }}
                    aria-valuenow={uploadProgress} 
                    aria-valuemin="0" 
                    aria-valuemax="100"
                  ></div>
                </div>
              </div>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowNewResourceModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleCreateResource}
            disabled={
              uploadingResource || 
              !newResource.title || 
              !newResource.description || 
              (newResource.type === 'link' ? !newResource.url : !newResource.file)
            }
          >
            {uploadingResource ? 'Uploading...' : 'Add Resource'}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Resource Detail Modal */}
      <Modal 
        show={showResourceModal} 
        onHide={() => setShowResourceModal(false)}
        size="lg"
      >
        {selectedResource && (
          <>
            <Modal.Header closeButton>
              <Modal.Title>{selectedResource.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="resource-detail">
                <div className="resource-header mb-4">
                  <div className="d-flex align-items-center">
                    <div className="resource-icon-lg me-3">
                      <i className={getResourceTypeIcon(selectedResource.type)}></i>
                    </div>
                    
                    <div>
                      <h4>{selectedResource.title}</h4>
                      <div className="resource-meta">
                        <div className="meta-item">
                          <i className="fas fa-user me-1"></i>
                          {selectedResource.createdBy?.name || 'Unknown User'}
                        </div>
                        
                        <div className="meta-item">
                          <i className="fas fa-calendar-alt me-1"></i>
                          {new Date(selectedResource.createdAt).toLocaleDateString()}
                        </div>
                        
                        {selectedResource.fileSize && (
                          <div className="meta-item">
                            <i className="fas fa-hdd me-1"></i>
                            {formatFileSize(selectedResource.fileSize)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="resource-content mb-4">
                  <h5>Description</h5>
                  <p>{selectedResource.description}</p>
                </div>
                
                {selectedResource.type === 'image' && selectedResource.url && (
                  <div className="resource-preview mb-4">
                    <h5>Preview</h5>
                    <img 
                      src={selectedResource.url} 
                      alt={selectedResource.title}
                      className="img-fluid resource-image"
                    />
                  </div>
                )}
                
                <div className="resource-actions mb-4">
                  <Button
                    variant={hasLikedResource(selectedResource) ? "primary" : "outline-primary"}
                    className="me-2"
                    onClick={() => handleLikeResource(selectedResource._id)}
                  >
                    <i className="fas fa-thumbs-up me-1"></i>
                    {selectedResource.likes?.length || 0} Likes
                  </Button>
                  
                  {selectedResource.type !== 'link' && (
                    <Button
                      variant="outline-success"
                      onClick={() => handleDownloadResource(selectedResource._id)}
                    >
                      <i className="fas fa-download me-1"></i>
                      Download
                    </Button>
                  )}
                  
                  {selectedResource.type === 'link' && (
                    <Button
                      variant="outline-success"
                      href={selectedResource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className="fas fa-external-link-alt me-1"></i>
                      Open Link
                    </Button>
                  )}
                  
                  {isModerator && !selectedResource.isApproved && (
                    <Button
                      variant="success"
                      className="ms-2"
                      onClick={() => handleApproveResource(selectedResource._id)}
                    >
                      <i className="fas fa-check me-1"></i>
                      Approve Resource
                    </Button>
                  )}
                </div>
                
                <div className="resource-comments">
                  <h5>Comments ({selectedResource.comments?.length || 0})</h5>
                  
                  <Form className="comment-form mb-4" onSubmit={(e) => {
                    e.preventDefault();
                    handleAddComment();
                  }}>
                    <InputGroup>
                      <Form.Control
                        placeholder="Add a comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        disabled={addingComment}
                      />
                      <Button 
                        variant="primary" 
                        type="submit"
                        disabled={addingComment || !newComment.trim()}
                      >
                        {addingComment ? (
                          <Spinner
                            as="span"
                            animation="border"
                            size="sm"
                            role="status"
                            aria-hidden="true"
                          />
                        ) : (
                          <i className="fas fa-paper-plane"></i>
                        )}
                      </Button>
                    </InputGroup>
                  </Form>
                  
                  {selectedResource.comments && selectedResource.comments.length > 0 ? (
                    <ListGroup className="comment-list">
                      {selectedResource.comments.map(comment => (
                        <ListGroup.Item key={comment._id} className="comment-item">
                          <div className="comment-header">
                            <div className="d-flex align-items-center">
                              {comment.createdBy.avatar ? (
                                <img 
                                  src={comment.createdBy.avatar} 
                                  alt={comment.createdBy.name} 
                                  className="avatar me-2"
                                />
                              ) : (
                                <div className="avatar-placeholder me-2">
                                  {comment.createdBy.name.charAt(0)}
                                </div>
                              )}
                              
                              <div>
                                <h6 className="mb-0">{comment.createdBy.name}</h6>
                                <small className="text-muted">
                                  {new Date(comment.createdAt).toLocaleString()}
                                </small>
                              </div>
                            </div>
                          </div>
                          
                          <div className="comment-content mt-2">
                            <p>{comment.content}</p>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  ) : (
                    <Alert variant="light">
                      No comments yet. Be the first to comment!
                    </Alert>
                  )}
                </div>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowResourceModal(false)}>
                Close
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </div>
  );
};

export default ResourceList;
