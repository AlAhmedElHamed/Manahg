import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Button, Form, Card, Nav, Tab, Alert, Spinner } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './LandingPageEditor.css';

// Mock component imports (in a real app, these would be actual components)
const ElementsPanel = () => (
  <div className="elements-panel">
    <h5>Page Elements</h5>
    <div className="elements-list">
      <div className="element-item" draggable>Header</div>
      <div className="element-item" draggable>Hero Section</div>
      <div className="element-item" draggable>Features</div>
      <div className="element-item" draggable>Testimonials</div>
      <div className="element-item" draggable>Pricing Table</div>
      <div className="element-item" draggable>Contact Form</div>
      <div className="element-item" draggable>Call to Action</div>
      <div className="element-item" draggable>Footer</div>
    </div>
  </div>
);

const StylesPanel = ({ onStyleChange }) => {
  const [styles, setStyles] = useState({
    primaryColor: '#0d6efd',
    secondaryColor: '#6c757d',
    fontFamily: 'Arial, sans-serif',
    headerBg: '#ffffff',
    footerBg: '#f8f9fa'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStyles(prev => ({
      ...prev,
      [name]: value
    }));
    onStyleChange({ ...styles, [name]: value });
  };

  return (
    <div className="styles-panel">
      <h5>Page Styles</h5>
      <Form>
        <Form.Group className="mb-3">
          <Form.Label>Primary Color</Form.Label>
          <Form.Control
            type="color"
            name="primaryColor"
            value={styles.primaryColor}
            onChange={handleChange}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Secondary Color</Form.Label>
          <Form.Control
            type="color"
            name="secondaryColor"
            value={styles.secondaryColor}
            onChange={handleChange}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Font Family</Form.Label>
          <Form.Select
            name="fontFamily"
            value={styles.fontFamily}
            onChange={handleChange}
          >
            <option value="Arial, sans-serif">Arial</option>
            <option value="'Roboto', sans-serif">Roboto</option>
            <option value="'Open Sans', sans-serif">Open Sans</option>
            <option value="'Montserrat', sans-serif">Montserrat</option>
          </Form.Select>
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Header Background</Form.Label>
          <Form.Control
            type="color"
            name="headerBg"
            value={styles.headerBg}
            onChange={handleChange}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Footer Background</Form.Label>
          <Form.Control
            type="color"
            name="footerBg"
            value={styles.footerBg}
            onChange={handleChange}
          />
        </Form.Group>
      </Form>
    </div>
  );
};

const SettingsPanel = ({ onSettingsChange }) => {
  const [settings, setSettings] = useState({
    pageName: 'My Landing Page',
    pageSlug: 'my-landing-page',
    metaTitle: 'My Landing Page | Course Funnels',
    metaDescription: 'A beautiful landing page created with Course Funnels',
    ogImage: '',
    favicon: '',
    analytics: '',
    customCss: '',
    customJs: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: value
    }));
    onSettingsChange({ ...settings, [name]: value });
  };

  return (
    <div className="settings-panel">
      <h5>Page Settings</h5>
      <Form>
        <Form.Group className="mb-3">
          <Form.Label>Page Name</Form.Label>
          <Form.Control
            type="text"
            name="pageName"
            value={settings.pageName}
            onChange={handleChange}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>URL Slug</Form.Label>
          <Form.Control
            type="text"
            name="pageSlug"
            value={settings.pageSlug}
            onChange={handleChange}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Meta Title</Form.Label>
          <Form.Control
            type="text"
            name="metaTitle"
            value={settings.metaTitle}
            onChange={handleChange}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Meta Description</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            name="metaDescription"
            value={settings.metaDescription}
            onChange={handleChange}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>OG Image URL</Form.Label>
          <Form.Control
            type="text"
            name="ogImage"
            value={settings.ogImage}
            onChange={handleChange}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Custom CSS</Form.Label>
          <Form.Control
            as="textarea"
            rows={5}
            name="customCss"
            value={settings.customCss}
            onChange={handleChange}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Custom JavaScript</Form.Label>
          <Form.Control
            as="textarea"
            rows={5}
            name="customJs"
            value={settings.customJs}
            onChange={handleChange}
          />
        </Form.Group>
      </Form>
    </div>
  );
};

const LandingPageEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('editor');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const editorRef = useRef(null);

  // Fetch page data
  useEffect(() => {
    const fetchPageData = async () => {
      try {
        setLoading(true);
        if (id) {
          // In a real app, fetch from API
          // const response = await axios.get(`/api/landing-pages/${id}`);
          // setPageData(response.data);
          
          // Mock data for development
          setPageData({
            id: id,
            name: 'Sample Landing Page',
            slug: 'sample-landing-page',
            content: '<div class="container"><h1>Welcome to our Landing Page</h1><p>This is a sample landing page content.</p></div>',
            styles: {
              primaryColor: '#0d6efd',
              secondaryColor: '#6c757d',
              fontFamily: 'Arial, sans-serif',
              headerBg: '#ffffff',
              footerBg: '#f8f9fa'
            },
            settings: {
              metaTitle: 'Sample Landing Page | Course Funnels',
              metaDescription: 'A beautiful landing page created with Course Funnels',
              ogImage: '',
              favicon: '',
              analytics: '',
              customCss: '',
              customJs: ''
            },
            elements: []
          });
        } else {
          // New page
          setPageData({
            name: 'New Landing Page',
            slug: 'new-landing-page',
            content: '<div class="container"><h1>Welcome to your new Landing Page</h1><p>Start editing to customize your page.</p></div>',
            styles: {
              primaryColor: '#0d6efd',
              secondaryColor: '#6c757d',
              fontFamily: 'Arial, sans-serif',
              headerBg: '#ffffff',
              footerBg: '#f8f9fa'
            },
            settings: {
              metaTitle: 'New Landing Page | Course Funnels',
              metaDescription: 'A beautiful landing page created with Course Funnels',
              ogImage: '',
              favicon: '',
              analytics: '',
              customCss: '',
              customJs: ''
            },
            elements: []
          });
        }
        setLoading(false);
      } catch (err) {
        setError('Failed to load page data. Please try again.');
        setLoading(false);
      }
    };

    fetchPageData();
  }, [id]);

  // Handle style changes
  const handleStyleChange = (styles) => {
    setPageData(prev => ({
      ...prev,
      styles
    }));
  };

  // Handle settings changes
  const handleSettingsChange = (settings) => {
    setPageData(prev => ({
      ...prev,
      settings
    }));
  };

  // Handle content changes
  const handleContentChange = (content) => {
    setPageData(prev => ({
      ...prev,
      content
    }));
  };

  // Save page
  const handleSave = async () => {
    try {
      setIsSaving(true);
      setSaveSuccess(false);
      
      // In a real app, save to API
      // if (id) {
      //   await axios.put(`/api/landing-pages/${id}`, pageData);
      // } else {
      //   const response = await axios.post('/api/landing-pages', pageData);
      //   navigate(`/landing-pages/editor/${response.data.id}`);
      // }
      
      // Mock save for development
      setTimeout(() => {
        setIsSaving(false);
        setSaveSuccess(true);
        
        // Hide success message after 3 seconds
        setTimeout(() => {
          setSaveSuccess(false);
        }, 3000);
      }, 1000);
    } catch (err) {
      setError('Failed to save page. Please try again.');
      setIsSaving(false);
    }
  };

  // Generate preview
  const handlePreview = () => {
    // In a real app, this would generate a preview URL
    setPreviewUrl(`/preview/landing-page/${id || 'new'}`);
    window.open(previewUrl, '_blank');
  };

  // Handle publish
  const handlePublish = async () => {
    try {
      setIsSaving(true);
      
      // In a real app, publish to API
      // await axios.post(`/api/landing-pages/${id}/publish`);
      
      // Mock publish for development
      setTimeout(() => {
        setIsSaving(false);
        setSaveSuccess(true);
        
        // Hide success message after 3 seconds
        setTimeout(() => {
          setSaveSuccess(false);
        }, 3000);
      }, 1000);
    } catch (err) {
      setError('Failed to publish page. Please try again.');
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <Container fluid className="landing-page-editor py-4">
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="mt-2">Loading page editor...</p>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container fluid className="landing-page-editor py-4">
        <Alert variant="danger">{error}</Alert>
        <Button variant="primary" onClick={() => navigate('/landing-pages')}>
          Back to Landing Pages
        </Button>
      </Container>
    );
  }

  return (
    <Container fluid className="landing-page-editor p-0">
      <div className="editor-header">
        <div className="d-flex justify-content-between align-items-center p-3">
          <div>
            <h4 className="mb-0">{pageData.name}</h4>
            <small className="text-muted">Editing landing page</small>
          </div>
          <div>
            {saveSuccess && (
              <Alert variant="success" className="d-inline-block me-3 mb-0 py-2">
                Page saved successfully!
              </Alert>
            )}
            <Button 
              variant="outline-secondary" 
              className="me-2"
              onClick={handlePreview}
            >
              Preview
            </Button>
            <Button 
              variant="outline-primary" 
              className="me-2"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
            <Button 
              variant="primary"
              onClick={handlePublish}
              disabled={isSaving}
            >
              {isSaving ? 'Publishing...' : 'Publish'}
            </Button>
          </div>
        </div>
        
        <Nav variant="tabs" className="editor-tabs">
          <Nav.Item>
            <Nav.Link 
              active={activeTab === 'editor'} 
              onClick={() => setActiveTab('editor')}
            >
              Editor
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link 
              active={activeTab === 'settings'} 
              onClick={() => setActiveTab('settings')}
            >
              Settings
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link 
              active={activeTab === 'styles'} 
              onClick={() => setActiveTab('styles')}
            >
              Styles
            </Nav.Link>
          </Nav.Item>
        </Nav>
      </div>
      
      <div className="editor-content">
        {activeTab === 'editor' && (
          <Row className="g-0">
            <Col md={3} className="editor-sidebar">
              <ElementsPanel />
            </Col>
            <Col md={9} className="editor-main">
              <div 
                className="page-canvas"
                ref={editorRef}
                dangerouslySetInnerHTML={{ __html: pageData.content }}
              />
            </Col>
          </Row>
        )}
        
        {activeTab === 'settings' && (
          <div className="p-4">
            <SettingsPanel onSettingsChange={handleSettingsChange} />
          </div>
        )}
        
        {activeTab === 'styles' && (
          <div className="p-4">
            <StylesPanel onStyleChange={handleStyleChange} />
          </div>
        )}
      </div>
    </Container>
  );
};

export default LandingPageEditor;
