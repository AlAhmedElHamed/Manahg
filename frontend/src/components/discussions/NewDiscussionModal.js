import React, { useState } from 'react';
import { 
  Modal, Form, Button, 
  Alert, Spinner, Badge
} from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './NewDiscussionModal.css';
 


/**
 * New Discussion Modal Component
 * 
 * Modal for creating new discussions or announcements
 */
const NewDiscussionModal = ({ show, onHide, courseId, onDiscussionCreated }) => {
  const { currentUser } = useAuth();
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    isAnnouncement: false,
    isPinned: false,
    tags: '',
    allowReplies: true
  });
  
  // Loading and error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Handle form change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError('');
      
      // Parse tags
      const parsedTags = formData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag);
        
      // Create discussion data object
      const discussionData = {
        title: formData.title,
        description: formData.description,
        courseId: courseId,
        tags: parsedTags,
        isAnnouncement: formData.isAnnouncement,
        isPinned: formData.isPinned,
        allowReplies: formData.allowReplies
      };
      
      // Submit discussion
      const response = await axios.post('/api/discussions', discussionData);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        isAnnouncement: false,
        isPinned: false,
        tags: '',
        allowReplies: true
      });
      
      setLoading(false);
      
      // Notify parent component
      if (onDiscussionCreated) {
        onDiscussionCreated(response.data);
      }
    } catch (err) {
      console.error('Error creating discussion:', err);
      setError(err.response?.data?.message || 'Failed to create discussion');
      setLoading(false);
    }
  };
  
  // Check if user can create announcements or pin discussions
  const canCreateAnnouncement = () => {
    if (!currentUser) return false;
    
    // Only instructors and admins can create announcements or pin discussions
    return currentUser.roles.some(role => ['instructor', 'admin'].includes(role));
  };
  
  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {formData.isAnnouncement ? 'New Announcement' : 'New Discussion'}
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Title *</Form.Label>
            <Form.Control
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter a descriptive title"
            />
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Description *</Form.Label>
            <Form.Control
              as="textarea"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={5}
              placeholder="Provide details about your discussion topic"
            />
            <Form.Text className="text-muted">
              You can use markdown formatting for rich text.
            </Form.Text>
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Tags (comma-separated)</Form.Label>
            <Form.Control
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="e.g., question, help, resources"
            />
            <Form.Text className="text-muted">
              Tags help categorize your discussion and make it easier to find.
            </Form.Text>
          </Form.Group>
          
          {canCreateAnnouncement() && (
            <div className="d-flex mb-3">
              <Form.Check
                type="checkbox"
                id="isAnnouncement"
                label="Mark as Announcement"
                name="isAnnouncement"
                checked={formData.isAnnouncement}
                onChange={handleChange}
                className="me-4"
              />
              
              <Form.Check
                type="checkbox"
                id="isPinned"
                label="Pin Discussion"
                name="isPinned"
                checked={formData.isPinned}
                onChange={handleChange}
              />
            </div>
          )}
          
          <Form.Check
            type="checkbox"
            id="allowReplies"
            label="Allow Replies"
            name="allowReplies"
            checked={formData.allowReplies}
            onChange={handleChange}
            className="mb-3"
          />
          
          <div className="discussion-preview">
            <h6>Preview</h6>
            <div className="preview-content">
              <h5>{formData.title || 'Discussion Title'}</h5>
              {formData.isAnnouncement && (
                <Badge bg="danger" className="me-1">Announcement</Badge>
              )}
              {formData.isPinned && (
                <Badge bg="warning" text="dark" className="me-1">Pinned</Badge>
              )}
              {!formData.allowReplies && (
                <Badge bg="secondary">No Replies</Badge>
              )}
              <p className="mt-2">{formData.description || 'Discussion description will appear here.'}</p>
              
              {formData.tags && (
                <div className="preview-tags mt-2">
                  {formData.tags.split(',').map((tag, index) => (
                    tag.trim() && (
                      <Badge 
                        key={index} 
                        bg="light" 
                        text="dark" 
                        className="me-1"
                      >
                        {tag.trim()}
                      </Badge>
                    )
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="d-flex justify-content-end mt-4">
            <Button variant="secondary" onClick={onHide} className="me-2" disabled={loading}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner as="span" animation="border" size="sm" className="me-2" />
                  Creating...
                </>
              ) : (
                formData.isAnnouncement ? 'Post Announcement' : 'Create Discussion'
              )}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default NewDiscussionModal;
