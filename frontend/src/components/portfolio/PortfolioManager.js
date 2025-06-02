import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Button, Form, 
  Alert, Tabs, Tab, Spinner, Modal, Badge, InputGroup
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import PortfolioItemForm from './PortfolioItemForm';
import './Portfolio.css';

/**
 * PortfolioManager Component
 * 
 * Allows users to manage their portfolio and portfolio items
 */
const PortfolioManager = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // State for portfolio
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // State for portfolio settings
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [customUrl, setCustomUrl] = useState('');
  const [socialLinks, setSocialLinks] = useState({
    website: '',
    linkedin: '',
    github: '',
    twitter: '',
    instagram: '',
    youtube: '',
    other: ''
  });
  
  // State for file uploads
  const [profileImage, setProfileImage] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState('');
  const [coverImagePreview, setCoverImagePreview] = useState('');
  
  // State for portfolio items
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  // State for saving
  const [saving, setSaving] = useState(false);
  
  // Fetch portfolio data
  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get('/api/portfolios/my-portfolio');
        const portfolioData = response.data;
        
        setPortfolio(portfolioData);
        
        // Set form values
        setTitle(portfolioData.title || 'My Portfolio');
        setBio(portfolioData.bio || '');
        setSkills(portfolioData.skills || []);
        setContactEmail(portfolioData.contactEmail || '');
        setIsPublic(portfolioData.isPublic !== undefined ? portfolioData.isPublic : true);
        setCustomUrl(portfolioData.customUrl || '');
        setSocialLinks({
          website: portfolioData.socialLinks?.website || '',
          linkedin: portfolioData.socialLinks?.linkedin || '',
          github: portfolioData.socialLinks?.github || '',
          twitter: portfolioData.socialLinks?.twitter || '',
          instagram: portfolioData.socialLinks?.instagram || '',
          youtube: portfolioData.socialLinks?.youtube || '',
          other: portfolioData.socialLinks?.other || ''
        });
        
        // Set image previews
        if (portfolioData.profileImage) {
          setProfileImagePreview(portfolioData.profileImage);
        }
        
        if (portfolioData.coverImage) {
          setCoverImagePreview(portfolioData.coverImage);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching portfolio:', err);
        
        // If portfolio doesn't exist yet, don't show error
        if (err.response && err.response.status === 404) {
          setLoading(false);
        } else {
          setError('Failed to load portfolio. Please try again.');
          setLoading(false);
        }
      }
    };
    
    fetchPortfolio();
  }, []);
  
  // Handle profile image change
  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    
    if (file) {
      setProfileImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Handle cover image change
  const handleCoverImageChange = (e) => {
    const file = e.target.files[0];
    
    if (file) {
      setCoverImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Handle social links change
  const handleSocialLinkChange = (e) => {
    const { name, value } = e.target;
    
    setSocialLinks({
      ...socialLinks,
      [name]: value
    });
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
  
  // Save portfolio settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError('');
      setSuccessMessage('');
      
      // Create form data
      const formData = new FormData();
      formData.append('title', title);
      formData.append('bio', bio);
      
      // Add skills
      skills.forEach(skill => {
        formData.append('skills[]', skill);
      });
      
      formData.append('contactEmail', contactEmail);
      formData.append('isPublic', isPublic);
      formData.append('customUrl', customUrl);
      
      // Add social links
      Object.entries(socialLinks).forEach(([key, value]) => {
        if (value) {
          formData.append(`socialLinks[${key}]`, value);
        }
      });
      
      // Add images
      if (profileImage) {
        formData.append('profileImage', profileImage);
      }
      
      if (coverImage) {
        formData.append('coverImage', coverImage);
      }
      
      // Send request
      const response = await axios.post('/api/portfolios', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Update portfolio
      setPortfolio(response.data);
      
      // Reset file inputs
      setProfileImage(null);
      setCoverImage(null);
      
      setSuccessMessage('Portfolio settings saved successfully');
      setSaving(false);
    } catch (err) {
      console.error('Error saving portfolio settings:', err);
      setError(err.response?.data?.message || 'Failed to save portfolio settings');
      setSaving(false);
    }
  };
  
  // Handle add/edit portfolio item
  const handleItemSubmit = async (itemData, files) => {
    try {
      setError('');
      setSuccessMessage('');
      
      // Create form data
      const formData = new FormData();
      
      // Add item data
      Object.entries(itemData).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach(val => {
            formData.append(`${key}[]`, val);
          });
        } else if (value !== null && value !== undefined) {
          formData.append(key, value);
        }
      });
      
      // Add files
      if (files.mediaFile) {
        formData.append('mediaFile', files.mediaFile);
      }
      
      if (files.thumbnailFile) {
        formData.append('thumbnailFile', files.thumbnailFile);
      }
      
      let response;
      
      if (editingItem) {
        // Update existing item
        response = await axios.put(`/api/portfolios/items/${editingItem._id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        
        // Update portfolio items
        setPortfolio({
          ...portfolio,
          items: portfolio.items.map(item => 
            item._id === editingItem._id ? response.data : item
          )
        });
        
        setSuccessMessage('Portfolio item updated successfully');
      } else {
        // Add new item
        response = await axios.post('/api/portfolios/items', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        
        // Update portfolio items
        setPortfolio({
          ...portfolio,
          items: [...(portfolio?.items || []), response.data]
        });
        
        setSuccessMessage('Portfolio item added successfully');
      }
      
      // Close form
      setShowItemForm(false);
      setEditingItem(null);
    } catch (err) {
      console.error('Error saving portfolio item:', err);
      setError(err.response?.data?.message || 'Failed to save portfolio item');
    }
  };
  
  // Handle delete portfolio item
  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this portfolio item?')) {
      return;
    }
    
    try {
      setError('');
      setSuccessMessage('');
      
      await axios.delete(`/api/portfolios/items/${itemId}`);
      
      // Update portfolio items
      setPortfolio({
        ...portfolio,
        items: portfolio.items.filter(item => item._id !== itemId)
      });
      
      setSuccessMessage('Portfolio item deleted successfully');
    } catch (err) {
      console.error('Error deleting portfolio item:', err);
      setError(err.response?.data?.message || 'Failed to delete portfolio item');
    }
  };
  
  // Handle edit portfolio item
  const handleEditItem = (item) => {
    setEditingItem(item);
    setShowItemForm(true);
  };
  
  // View public portfolio
  const viewPublicPortfolio = () => {
    if (portfolio) {
      const url = portfolio.customUrl 
        ? `/portfolio/${portfolio.customUrl}` 
        : `/portfolio/${portfolio._id}`;
      
      navigate(url);
    }
  };
  
  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading portfolio...</p>
      </Container>
    );
  }
  
  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>My Portfolio</h1>
        
        {portfolio && portfolio.isPublic && (
          <Button 
            variant="outline-primary"
            onClick={viewPublicPortfolio}
          >
            <i className="fas fa-external-link-alt me-2"></i>
            View Public Portfolio
          </Button>
        )}
      </div>
      
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      
      {successMessage && (
        <Alert variant="success" dismissible onClose={() => setSuccessMessage('')}>
          {successMessage}
        </Alert>
      )}
      
      <Tabs defaultActiveKey="items" id="portfolio-tabs" className="mb-4">
        <Tab eventKey="items" title="Portfolio Items">
          <Card>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h3>My Portfolio Items</h3>
                
                <Button 
                  variant="primary"
                  onClick={() => {
                    setEditingItem(null);
                    setShowItemForm(true);
                  }}
                >
                  <i className="fas fa-plus me-2"></i>
                  Add New Item
                </Button>
              </div>
              
              {portfolio && portfolio.items && portfolio.items.length > 0 ? (
                <Row xs={1} md={2} lg={3} className="g-4">
                  {portfolio.items.map(item => (
                    <Col key={item._id}>
                      <Card className="portfolio-item-card h-100">
                        <div className="portfolio-item-thumbnail">
                          {item.thumbnailUrl ? (
                            <img 
                              src={item.thumbnailUrl} 
                              alt={item.title} 
                              className="portfolio-thumbnail"
                            />
                          ) : (
                            <div className="portfolio-thumbnail-placeholder">
                              <i className={
                                item.type === 'project' ? 'fas fa-project-diagram' :
                                item.type === 'assignment' ? 'fas fa-tasks' :
                                item.type === 'certificate' ? 'fas fa-certificate' :
                                item.type === 'badge' ? 'fas fa-award' :
                                'fas fa-file'
                              }></i>
                            </div>
                          )}
                          
                          <div className="portfolio-item-badges">
                            {item.featured && (
                              <Badge bg="warning" className="me-1">
                                <i className="fas fa-star me-1"></i>
                                Featured
                              </Badge>
                            )}
                            
                            <Badge bg={
                              item.visibility === 'public' ? 'success' :
                              item.visibility === 'private' ? 'danger' :
                              'info'
                            }>
                              <i className={
                                item.visibility === 'public' ? 'fas fa-globe me-1' :
                                item.visibility === 'private' ? 'fas fa-lock me-1' :
                                'fas fa-users me-1'
                              }></i>
                              {item.visibility.charAt(0).toUpperCase() + item.visibility.slice(1)}
                            </Badge>
                          </div>
                        </div>
                        
                        <Card.Body>
                          <Card.Title>{item.title}</Card.Title>
                          
                          <div className="portfolio-item-type mb-2">
                            <Badge bg="secondary">
                              {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                            </Badge>
                            
                            {item.courseId && (
                              <Badge bg="primary" className="ms-1">
                                <i className="fas fa-book me-1"></i>
                                {item.courseId.title || 'Course'}
                              </Badge>
                            )}
                          </div>
                          
                          <Card.Text className="portfolio-item-description">
                            {item.description}
                          </Card.Text>
                          
                          {item.tags && item.tags.length > 0 && (
                            <div className="portfolio-item-tags mb-2">
                              {item.tags.map((tag, index) => (
                                <Badge key={index} bg="light" text="dark" className="me-1 mb-1">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                          
                          {item.skills && item.skills.length > 0 && (
                            <div className="portfolio-item-skills mb-3">
                              <small className="text-muted d-block mb-1">Skills:</small>
                              {item.skills.map((skill, index) => (
                                <Badge key={index} bg="info" className="me-1 mb-1">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </Card.Body>
                        
                        <Card.Footer className="bg-white">
                          <div className="d-flex justify-content-between">
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => handleEditItem(item)}
                            >
                              <i className="fas fa-edit me-1"></i>
                              Edit
                            </Button>
                            
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleDeleteItem(item._id)}
                            >
                              <i className="fas fa-trash-alt me-1"></i>
                              Delete
                            </Button>
                          </div>
                        </Card.Footer>
                      </Card>
                    </Col>
                  ))}
                </Row>
              ) : (
                <div className="text-center py-5">
                  <i className="fas fa-folder-open mb-3" style={{ fontSize: '3rem', color: '#ccc' }}></i>
                  <h4>No Portfolio Items Yet</h4>
                  <p className="text-muted">
                    Showcase your work by adding projects, assignments, certificates, and more.
                  </p>
                  <Button 
                    variant="primary"
                    onClick={() => {
                      setEditingItem(null);
                      setShowItemForm(true);
                    }}
                  >
                    <i className="fas fa-plus me-2"></i>
                    Add Your First Item
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="settings" title="Portfolio Settings">
          <Card>
            <Card.Body>
              <h3 className="mb-4">Portfolio Settings</h3>
              
              <Form onSubmit={handleSaveSettings}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Portfolio Title</Form.Label>
                      <Form.Control
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Bio / About Me</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Tell others about yourself, your skills, and your experience"
                      />
                    </Form.Group>
                    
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
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Contact Email</Form.Label>
                      <Form.Control
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="Email where others can contact you"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Custom URL</Form.Label>
                      <InputGroup>
                        <InputGroup.Text>/portfolio/</InputGroup.Text>
                        <Form.Control
                          type="text"
                          value={customUrl}
                          onChange={(e) => setCustomUrl(e.target.value)}
                          placeholder="your-custom-url"
                        />
                      </InputGroup>
                      <Form.Text className="text-muted">
                        Create a custom URL for your portfolio (no spaces or special characters)
                      </Form.Text>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="switch"
                        id="portfolio-public-switch"
                        label="Make my portfolio public"
                        checked={isPublic}
                        onChange={(e) => setIsPublic(e.target.checked)}
                      />
                      <Form.Text className="text-muted">
                        When public, your portfolio can be viewed by anyone with the link
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Profile Image</Form.Label>
                      <div className="profile-image-container mb-2">
                        {profileImagePreview ? (
                          <img 
                            src={profileImagePreview} 
                            alt="Profile Preview" 
                            className="profile-image-preview"
                          />
                        ) : (
                          <div className="profile-image-placeholder">
                            <i className="fas fa-user"></i>
                          </div>
                        )}
                      </div>
                      <Form.Control
                        type="file"
                        accept="image/*"
                        onChange={handleProfileImageChange}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Cover Image</Form.Label>
                      <div className="cover-image-container mb-2">
                        {coverImagePreview ? (
                          <img 
                            src={coverImagePreview} 
                            alt="Cover Preview" 
                            className="cover-image-preview"
                          />
                        ) : (
                          <div className="cover-image-placeholder">
                            <i className="fas fa-image"></i>
                          </div>
                        )}
                      </div>
                      <Form.Control
                        type="file"
                        accept="image/*"
                        onChange={handleCoverImageChange}
                      />
                    </Form.Group>
                    
                    <h5 className="mt-4 mb-3">Social Links</h5>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <i className="fas fa-globe me-2"></i>
                        Website
                      </Form.Label>
                      <Form.Control
                        type="url"
                        name="website"
                        value={socialLinks.website}
                        onChange={handleSocialLinkChange}
                        placeholder="https://yourwebsite.com"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <i className="fab fa-linkedin me-2"></i>
                        LinkedIn
                      </Form.Label>
                      <Form.Control
                        type="url"
                        name="linkedin"
                        value={socialLinks.linkedin}
                        onChange={handleSocialLinkChange}
                        placeholder="https://linkedin.com/in/yourusername"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <i className="fab fa-github me-2"></i>
                        GitHub
                      </Form.Label>
                      <Form.Control
                        type="url"
                        name="github"
                        value={socialLinks.github}
                        onChange={handleSocialLinkChange}
                        placeholder="https://github.com/yourusername"
                      />
                    </Form.Group>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>
                            <i className="fab fa-twitter me-2"></i>
                            Twitter
                          </Form.Label>
                          <Form.Control
                            type="url"
                            name="twitter"
                            value={socialLinks.twitter}
                            onChange={handleSocialLinkChange}
                            placeholder="https://twitter.com/yourusername"
                          />
                        </Form.Group>
                      </Col>
                      
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>
                            <i className="fab fa-instagram me-2"></i>
                            Instagram
                          </Form.Label>
                          <Form.Control
                            type="url"
                            name="instagram"
                            value={socialLinks.instagram}
                            onChange={handleSocialLinkChange}
                            placeholder="https://instagram.com/yourusername"
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Col>
                </Row>
                
                <div className="d-flex justify-content-end mt-4">
                  <Button 
                    variant="primary" 
                    type="submit"
                    disabled={saving}
                  >
                    {saving ? (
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
                        Save Settings
                      </>
                    )}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
      
      {/* Portfolio Item Form Modal */}
      <Modal 
        show={showItemForm} 
        onHide={() => {
          setShowItemForm(false);
          setEditingItem(null);
        }}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {editingItem ? 'Edit Portfolio Item' : 'Add Portfolio Item'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <PortfolioItemForm 
            item={editingItem}
            onSubmit={handleItemSubmit}
            onCancel={() => {
              setShowItemForm(false);
              setEditingItem(null);
            }}
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default PortfolioManager;
