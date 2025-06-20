import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './LandingPageEditor.css';
 


const LandingPageEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [landingPage, setLandingPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('content');
  const [htmlContent, setHtmlContent] = useState('');
  const [cssContent, setCssContent] = useState('');
  const [jsContent, setJsContent] = useState('');
  const [pageSettings, setPageSettings] = useState({
    title: '',
    description: '',
    slug: '',
    seo: {
      metaTitle: '',
      metaDescription: '',
      ogImage: ''
    },
    customDomain: '',
    analytics: {
      googleAnalyticsId: '',
      facebookPixelId: ''
    }
  });
  const [previewMode, setPreviewMode] = useState('desktop');
  const [showPreview, setShowPreview] = useState(false);

  // Fetch landing page data
  useEffect(() => {
    const fetchLandingPage = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get(`/api/landing-pages/${id}`);
        const page = response.data;
        
        setLandingPage(page);
        setHtmlContent(page.html || '');
        setCssContent(page.css || '');
        setJsContent(page.js || '');
        setPageSettings({
          title: page.title || '',
          description: page.description || '',
          slug: page.slug || '',
          seo: {
            metaTitle: page.seo?.metaTitle || '',
            metaDescription: page.seo?.metaDescription || '',
            ogImage: page.seo?.ogImage || ''
          },
          customDomain: page.customDomain || '',
          analytics: {
            googleAnalyticsId: page.analytics?.googleAnalyticsId || '',
            facebookPixelId: page.analytics?.facebookPixelId || ''
          }
        });
        
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch landing page');
        setLoading(false);
      }
    };
    
    fetchLandingPage();
  }, [id]);

  // Handle input change for page settings
  const handleSettingsChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [section, field] = name.split('.');
      setPageSettings({
        ...pageSettings,
        [section]: {
          ...pageSettings[section],
          [field]: value
        }
      });
    } else {
      setPageSettings({
        ...pageSettings,
        [name]: value
      });
    }
  };

  // Save landing page
  const saveLandingPage = async () => {
    try {
      setSaving(true);
      
      const data = {
        title: pageSettings.title,
        slug: pageSettings.slug,
        content: pageContent,
        styles: pageStyles,
        scripts: pageScripts,
        settings: {
          seo: {
            metaTitle: pageSettings.seo?.metaTitle || pageSettings.title,
            metaDescription: pageSettings.seo?.metaDescription || '',
            ogImage: pageSettings.seo?.ogImage || ''
          },
          theme: pageSettings.theme,
          layout: pageSettings.layout,
          analytics: pageSettings.analytics
        }
      };
      
      await axios.put(`/api/landing-pages/${id}`, data);
      
      setSaving(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save landing page');
      setSaving(false);
    }
  };

  // Publish landing page
  const publishLandingPage = async () => {
    try {
      setSaving(true);
      setError('');
      
      await axios.put(`/api/landing-pages/${id}/publish`);
      
      // Update local state
      setLandingPage({
        ...landingPage,
        isPublished: true
      });
      
      setSaving(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish landing page');
      setSaving(false);
    }
  };

  // Unpublish landing page
  const unpublishLandingPage = async () => {
    try {
      setSaving(true);
      setError('');
      
      await axios.put(`/api/landing-pages/${id}/unpublish`);
      
      // Update local state
      setLandingPage({
        ...landingPage,
        isPublished: false
      });
      
      setSaving(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to unpublish landing page');
      setSaving(false);
    }
  };

  // Generate preview HTML
  const generatePreviewHtml = () => {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${pageSettings.title}</title>
        <style>
          ${cssContent}
        </style>
      </head>
      <body>
        ${htmlContent}
        <script>
          ${jsContent}
        </script>
      </body>
      </html>
    `;
  };

  if (loading) {
    return (
      <div className="landing-page-editor loading">
        <div className="spinner-border" role="status">
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="landing-page-editor">
      <div className="editor-header">
        <div className="editor-title">
          <h1>Editing: {pageSettings.title}</h1>
          <div className="page-status">
            {landingPage.isPublished ? (
              <span className="status-badge published">Published</span>
            ) : (
              <span className="status-badge draft">Draft</span>
            )}
          </div>
        </div>
        
        <div className="editor-actions">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate('/landing-pages')}
          >
            Back to List
          </button>
          
          <button 
            className="btn btn-outline-primary"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>
          
          <button 
            className="btn btn-primary"
            onClick={saveLandingPage}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          
          {landingPage.isPublished ? (
            <button 
              className="btn btn-outline-warning"
              onClick={unpublishLandingPage}
              disabled={saving}
            >
              Unpublish
            </button>
          ) : (
            <button 
              className="btn btn-success"
              onClick={publishLandingPage}
              disabled={saving}
            >
              Publish
            </button>
          )}
        </div>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <div className={`editor-container ${showPreview ? 'with-preview' : ''}`}>
        <div className="editor-sidebar">
          <div className="editor-tabs">
            <button 
              className={`tab-btn ${activeTab === 'content' ? 'active' : ''}`}
              onClick={() => setActiveTab('content')}
            >
              Content
            </button>
            <button 
              className={`tab-btn ${activeTab === 'styles' ? 'active' : ''}`}
              onClick={() => setActiveTab('styles')}
            >
              Styles
            </button>
            <button 
              className={`tab-btn ${activeTab === 'scripts' ? 'active' : ''}`}
              onClick={() => setActiveTab('scripts')}
            >
              Scripts
            </button>
            <button 
              className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              Settings
            </button>
          </div>
          
          <div className="editor-content">
            {activeTab === 'content' && (
              <div className="code-editor">
                <h3>HTML Content</h3>
                <textarea
                  value={htmlContent}
                  onChange={(e) => setHtmlContent(e.target.value)}
                  className="code-textarea"
                  placeholder="Enter your HTML content here..."
                  rows="20"
                ></textarea>
              </div>
            )}
            
            {activeTab === 'styles' && (
              <div className="code-editor">
                <h3>CSS Styles</h3>
                <textarea
                  value={cssContent}
                  onChange={(e) => setCssContent(e.target.value)}
                  className="code-textarea"
                  placeholder="Enter your CSS styles here..."
                  rows="20"
                ></textarea>
              </div>
            )}
            
            {activeTab === 'scripts' && (
              <div className="code-editor">
                <h3>JavaScript</h3>
                <textarea
                  value={jsContent}
                  onChange={(e) => setJsContent(e.target.value)}
                  className="code-textarea"
                  placeholder="Enter your JavaScript code here..."
                  rows="20"
                ></textarea>
              </div>
            )}
            
            {activeTab === 'settings' && (
              <div className="settings-editor">
                <h3>Page Settings</h3>
                
                <div className="settings-section">
                  <h4>Basic Information</h4>
                  
                  <div className="form-group">
                    <label htmlFor="title">Page Title</label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      value={pageSettings.title}
                      onChange={handleSettingsChange}
                      className="form-control"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="description">Description</label>
                    <textarea
                      id="description"
                      name="description"
                      value={pageSettings.description}
                      onChange={handleSettingsChange}
                      className="form-control"
                      rows="3"
                    ></textarea>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="slug">URL Slug</label>
                    <div className="input-group">
                      <span className="input-group-text">yourdomain.com/</span>
                      <input
                        type="text"
                        id="slug"
                        name="slug"
                        value={pageSettings.slug}
                        onChange={handleSettingsChange}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="settings-section">
                  <h4>SEO Settings</h4>
                  
                  <div className="form-group">
                    <label htmlFor="seo.metaTitle">Meta Title</label>
                    <input
                      type="text"
                      id="seo.metaTitle"
                      name="seo.metaTitle"
                      value={pageSettings.seo.metaTitle}
                      onChange={handleSettingsChange}
                      className="form-control"
                    />
                    <small className="form-text text-muted">
                      Recommended length: 50-60 characters
                    </small>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="seo.metaDescription">Meta Description</label>
                    <textarea
                      id="seo.metaDescription"
                      name="seo.metaDescription"
                      value={pageSettings.seo.metaDescription}
                      onChange={handleSettingsChange}
                      className="form-control"
                      rows="3"
                    ></textarea>
                    <small className="form-text text-muted">
                      Recommended length: 150-160 characters
                    </small>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="seo.ogImage">Social Share Image URL</label>
                    <input
                      type="text"
                      id="seo.ogImage"
                      name="seo.ogImage"
                      value={pageSettings.seo.ogImage}
                      onChange={handleSettingsChange}
                      className="form-control"
                    />
                    <small className="form-text text-muted">
                      Recommended size: 1200x630 pixels
                    </small>
                  </div>
                </div>
                
                <div className="settings-section">
                  <h4>Domain Settings</h4>
                  
                  <div className="form-group">
                    <label htmlFor="customDomain">Custom Domain</label>
                    <input
                      type="text"
                      id="customDomain"
                      name="customDomain"
                      value={pageSettings.customDomain}
                      onChange={handleSettingsChange}
                      className="form-control"
                      placeholder="e.g., landing.yourdomain.com"
                    />
                    <small className="form-text text-muted">
                      You'll need to configure DNS settings for your domain separately.
                    </small>
                  </div>
                </div>
                
                <div className="settings-section">
                  <h4>Analytics Settings</h4>
                  
                  <div className="form-group">
                    <label htmlFor="analytics.googleAnalyticsId">Google Analytics ID</label>
                    <input
                      type="text"
                      id="analytics.googleAnalyticsId"
                      name="analytics.googleAnalyticsId"
                      value={pageSettings.analytics.googleAnalyticsId}
                      onChange={handleSettingsChange}
                      className="form-control"
                      placeholder="e.g., UA-XXXXXXXXX-X or G-XXXXXXXXXX"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="analytics.facebookPixelId">Facebook Pixel ID</label>
                    <input
                      type="text"
                      id="analytics.facebookPixelId"
                      name="analytics.facebookPixelId"
                      value={pageSettings.analytics.facebookPixelId}
                      onChange={handleSettingsChange}
                      className="form-control"
                      placeholder="e.g., XXXXXXXXXXXXXXXXXX"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {showPreview && (
          <div className="editor-preview">
            <div className="preview-header">
              <h3>Preview</h3>
              <div className="preview-controls">
                <button 
                  className={`preview-mode-btn ${previewMode === 'desktop' ? 'active' : ''}`}
                  onClick={() => setPreviewMode('desktop')}
                  title="Desktop View"
                >
                  <i className="fas fa-desktop"></i>
                </button>
                <button 
                  className={`preview-mode-btn ${previewMode === 'tablet' ? 'active' : ''}`}
                  onClick={() => setPreviewMode('tablet')}
                  title="Tablet View"
                >
                  <i className="fas fa-tablet-alt"></i>
                </button>
                <button 
                  className={`preview-mode-btn ${previewMode === 'mobile' ? 'active' : ''}`}
                  onClick={() => setPreviewMode('mobile')}
                  title="Mobile View"
                >
                  <i className="fas fa-mobile-alt"></i>
                </button>
              </div>
            </div>
            
            <div className={`preview-container ${previewMode}`}>
              <iframe
                srcDoc={generatePreviewHtml()}
                title="Landing Page Preview"
                className="preview-iframe"
              ></iframe>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LandingPageEditor;
