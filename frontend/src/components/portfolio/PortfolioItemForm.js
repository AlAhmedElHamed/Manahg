import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Spinner, Badge } from 'react-bootstrap';
import api from '../../utils/api';

/**
 * PortfolioItemForm Component
 * 
 * Form for adding or editing portfolio items
 */
const PortfolioItemForm = ({ item, onSubmit, onCancel }) => {
  // State for form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('project');
  const [mediaType, setMediaType] = useState('image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [courseId, setCourseId] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [featured, setFeatured] = useState(false);
  const [visibility, setVisibility] = useState('public');
  
  // State for media previews
  const [mediaPreview, setMediaPreview] = useState('');
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  
  // State for loading courses
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  
  // State for submitting
  const [submitting, setSubmitting] = useState(false);
  
  // Initialize form with item data if editing
  useEffect(() => {
    if (item) {
      setTitle(item.title || '');
      setDescription(item.description || '');
      setType(item.type || 'project');
      setMediaType(item.mediaType || 'image');
      setMediaUrl(item.mediaUrl || '');
      setThumbnailUrl(item.thumbnailUrl || '');
      setCourseId(item.courseId?._id || item.courseId || '');
      setTags(item.tags || []);
      setSkills(item.skills || []);
      setFeatured(item.featured || false);
      setVisibility(item.visibility || 'public');
      
      // Set previews
      if (item.mediaUrl) {
        setMediaPreview(item.mediaUrl);
      }
      
      if (item.thumbnailUrl) {
        setThumbnailPreview(item.thumbnailUrl);
      }
    }
  }, [item]);
  
  // Fetch courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoadingCourses(true);
        
        const response = await api.get('/courses/my-courses');
        setCourses(response.data);
        
        setLoadingCourses(false);
      } catch (err) {
        console.error('Error fetching courses:', err);
        setLoadingCourses(false);
      }
    };
    
    fetchCourses();
  }, []);
  
  // Handle media file change
  const handleMediaFileChange = (e) => {
    const file = e.target.files[0];
    
    if (file) {
      setMediaFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Handle thumbnail file change
  const handleThumbnailFileChange = (e) => {
    const file = e.target.files[0];
    
    if (file) {
      setThumbnailFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Handle tag add
  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };
  
  // Handle tag remove
  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };
  
  // Handle tag input keypress
  const handleTagKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };
  
  // Handle skill add
  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };
  
  // Handle skill remove
  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };
  
  // Handle skill input keypress
  const handleSkillKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      
      // Prepare item data
      const itemData = {
        title,
        description,
        type,
        mediaType,
        tags,
        skills,
        featured,
        visibility
      };
      
      // Add media URL if link or embed
      if (mediaType === 'link' || mediaType === 'embed') {
        itemData.mediaUrl = mediaUrl;
      }
      
      // Add thumbnail URL if provided
      if (thumbnailUrl && !thumbnailFile) {
        itemData.thumbnailUrl = thumbnailUrl;
      }
      
      // Add course ID if provided
      if (courseId) {
        itemData.courseId = courseId;
      }
      
      // Prepare files
      const files = {
        mediaFile: mediaType !== 'link' && mediaType !== 'embed' ? mediaFile : null,
        thumbnailFile
      };
      
      // Submit form
      await onSubmit(itemData, files);
      
      setSubmitting(false);
    } catch (err) {
      console.error('Error submitting form:', err);
      setSubmitting(false);
    }
  };
  
  return (
    <Form onSubmit={handleSubmit}>
      <Form.Group className="mb-3">
        <Form.Label>Title</Form.Label>
        <Form.Control
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter a title for your portfolio item"
          required
        />
      </Form.Group>
      
      <Form.Group className="mb-3">
        <Form.Label>Description</Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your portfolio item"
          required
        />
      </Form.Group>
      
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Item Type</Form.Label>
            <Form.Select
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="project">Project</option>
              <option value="assignment">Assignment</option>
              <option value="certificate">Certificate</option>
              <option value="badge">Badge</option>
              <option value="custom">Custom</option>
            </Form.Select>
          </Form.Group>
        </Col>
        
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Related Course</Form.Label>
            <Form.Select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
            >
              <option value="">None</option>
              {loadingCourses ? (
                <option disabled>Loading courses...</option>
              ) : (
                courses.map(course => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))
              )}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>
      
      <Form.Group className="mb-3">
        <Form.Label>Media Type</Form.Label>
        <Form.Select
          value={mediaType}
          onChange={(e) => setMediaType(e.target.value)}
        >
          <option value="image">Image</option>
          <option value="video">Video</option>
          <option value="document">Document</option>
          <option value="link">External Link</option>
          <option value="embed">Embed Code</option>
        </Form.Select>
      </Form.Group>
      
      {(mediaType === 'link' || mediaType === 'embed') ? (
        <Form.Group className="mb-3">
          <Form.Label>
            {mediaType === 'link' ? 'External Link URL' : 'Embed Code/URL'}
          </Form.Label>
          <Form.Control
            type="text"
            value={mediaUrl}
            onChange={(e) => setMediaUrl(e.target.value)}
            placeholder={mediaType === 'link' ? 'https://example.com' : 'Embed code or URL'}
            required
          />
          <Form.Text className="text-muted">
            {mediaType === 'link' 
              ? 'Enter the URL to the external content' 
              : 'Enter embed code or URL for videos, presentations, etc.'}
          </Form.Text>
        </Form.Group>
      ) : (
        <Form.Group className="mb-3">
          <Form.Label>Media File</Form.Label>
          {mediaPreview && (
            <div className="media-preview mb-2">
              {mediaType === 'image' ? (
                <img 
                  src={mediaPreview} 
                  alt="Media Preview" 
                  className="media-preview-image"
                />
              ) : mediaType === 'video' ? (
                <video 
                  src={mediaPreview} 
                  controls 
                  className="media-preview-video"
                />
              ) : (
                <div className="media-preview-document">
                  <i className="fas fa-file-alt me-2"></i>
                  Document Preview
                </div>
              )}
            </div>
          )}
          <Form.Control
            type="file"
            onChange={handleMediaFileChange}
            accept={
              mediaType === 'image' ? 'image/*' :
              mediaType === 'video' ? 'video/*' :
              mediaType === 'document' ? '.pdf,.doc,.docx,.ppt,.pptx' :
              '*/*'
            }
            required={!item || !item.mediaUrl}
          />
          <Form.Text className="text-muted">
            {mediaType === 'image' 
              ? 'Upload an image file (JPG, PNG, GIF)' 
              : mediaType === 'video'
              ? 'Upload a video file (MP4, WebM)'
              : 'Upload a document file (PDF, DOC, PPT)'}
          </Form.Text>
        </Form.Group>
      )}
      
      <Form.Group className="mb-3">
        <Form.Label>Thumbnail Image</Form.Label>
        {thumbnailPreview && (
          <div className="thumbnail-preview mb-2">
            <img 
              src={thumbnailPreview} 
              alt="Thumbnail Preview" 
              className="thumbnail-preview-image"
            />
          </div>
        )}
        <Form.Control
          type="file"
          accept="image/*"
          onChange={handleThumbnailFileChange}
        />
        <Form.Text className="text-muted">
          Optional thumbnail image to represent this item in your portfolio
        </Form.Text>
      </Form.Group>
      
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Tags</Form.Label>
            <div className="d-flex">
              <Form.Control
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={handleTagKeyPress}
                placeholder="Add a tag"
              />
              <Button 
                variant="outline-primary" 
                onClick={handleAddTag}
                className="ms-2"
              >
                Add
              </Button>
            </div>
            
            <div className="tags-container mt-2">
              {tags.map((tag, index) => (
                <Badge 
                  key={index} 
                  bg="light" 
                  text="dark" 
                  className="me-1 mb-1 tag-badge"
                >
                  {tag}
                  <span 
                    className="tag-remove"
                    onClick={() => handleRemoveTag(tag)}
                  >
                    &times;
                  </span>
                </Badge>
              ))}
            </div>
            <Form.Text className="text-muted">
              Add tags to help categorize your portfolio item
            </Form.Text>
          </Form.Group>
        </Col>
        
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Skills</Form.Label>
            <div className="d-flex">
              <Form.Control
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyPress={handleSkillKeyPress}
                placeholder="Add a skill"
              />
              <Button 
                variant="outline-primary" 
                onClick={handleAddSkill}
                className="ms-2"
              >
                Add
              </Button>
            </div>
            
            <div className="skills-container mt-2">
              {skills.map((skill, index) => (
                <Badge 
                  key={index} 
                  bg="info" 
                  className="me-1 mb-1 skill-badge"
                >
                  {skill}
                  <span 
                    className="skill-remove"
                    onClick={() => handleRemoveSkill(skill)}
                  >
                    &times;
                  </span>
                </Badge>
              ))}
            </div>
            <Form.Text className="text-muted">
              Add skills demonstrated in this portfolio item
            </Form.Text>
          </Form.Group>
        </Col>
      </Row>
      
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Check
              type="switch"
              id="featured-switch"
              label="Feature this item in my portfolio"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            <Form.Text className="text-muted">
              Featured items appear prominently in your portfolio
            </Form.Text>
          </Form.Group>
        </Col>
        
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Visibility</Form.Label>
            <Form.Select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
            >
              <option value="public">Public (visible to everyone)</option>
              <option value="private">Private (only visible to you)</option>
              <option value="selected_courses">Selected Courses (visible to course members)</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>
      
      <div className="d-flex justify-content-end mt-4">
        <Button 
          variant="secondary" 
          onClick={onCancel}
          className="me-2"
          disabled={submitting}
        >
          Cancel
        </Button>
        
        <Button 
          variant="primary" 
          type="submit"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Spinner
                as="span"
                animation="border"
                size="sm"
                role="status"
                aria-hidden="true"
                className="me-2"
              />
              Saving...
            </>
          ) : (
            <>
              <i className="fas fa-save me-2"></i>
              {item ? 'Update Item' : 'Add Item'}
            </>
          )}
        </Button>
      </div>
    </Form>
  );
};

export default PortfolioItemForm;
