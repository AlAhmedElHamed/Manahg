import React, {useState, useEffect, useCallback} from 'react';
import api from '../../utils/api';
import './TemplatePreviewModal.css';

const TemplatePreviewModal = ({ template, onClose, onUseTemplate }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fullTemplate, setFullTemplate] = useState(null);
  const [previewMode, setPreviewMode] = useState('desktop');

  
const fetchTemplateDetails = useCallback(async () => {
    try {
      // Fetch full template data including HTML, CSS, and JS
      const response = await api.get(`/templates/${template.id}`);
      setFullTemplate(response.data);
    } catch (err) {
      setError('Failed to load template details');
    }
  }, [template?.id]);
  useEffect(() => {
    
    
    fetchTemplateDetails();
  }, [template._id, fetchTemplateDetails]);

  // Format category for display
  const formatCategory = (category) => {
    return category
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Render template preview iframe
  const renderPreview = () => {
    if (!fullTemplate) return null;
    
    const { html, css, js } = fullTemplate;
    
    // Create a complete HTML document
    const previewHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${fullTemplate.name} Preview</title>
        <style>
          ${css}
        </style>
      </head>
      <body>
        ${html}
        <script>
          ${js || ''}
        </script>
      </body>
      </html>
    `;
    
    // Create a blob and URL for the iframe
    const blob = new Blob([previewHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    return (
      <div className={`preview-container ${previewMode}`}>
        <iframe 
          src={url} 
          title={`${fullTemplate.name} Preview`}
          className="preview-iframe"
        ></iframe>
      </div>
    );
  };

  return (
    <div className="template-preview-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Template Preview: {template.name}</h3>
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
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        
        <div className="modal-body">
          {loading ? (
            <div className="preview-loading">
              <div className="spinner-border" role="status">
                <span className="sr-only">Loading...</span>
              </div>
            </div>
          ) : error ? (
            <div className="preview-error">
              <p>{error}</p>
              <button 
                className="btn btn-primary"
                onClick={() => window.location.reload()}
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="preview-content">
              <div className="preview-sidebar">
                <div className="template-details">
                  <img 
                    src={template.thumbnail} 
                    alt={template.name} 
                    className="template-thumbnail"
                  />
                  
                  <h4>{template.name}</h4>
                  
                  <div className="template-meta">
                    <span className="template-category">{formatCategory(template.category)}</span>
                    <span className="template-usage">{template.usageCount} uses</span>
                  </div>
                  
                  <p className="template-description">{template.description}</p>
                  
                  {template.tags && template.tags.length > 0 && (
                    <div className="template-tags">
                      <h5>Tags</h5>
                      <div className="tags-list">
                        {template.tags.map((tag, index) => (
                          <span key={index} className="tag">{tag}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="template-features">
                    <h5>Features</h5>
                    <ul>
                      <li>
                        <i className={`feature-icon ${template.isResponsive ? 'feature-yes' : 'feature-no'}`}>
                          {template.isResponsive ? '✓' : '✗'}
                        </i>
                        Mobile Responsive
                      </li>
                      <li>
                        <i className="feature-icon feature-yes">✓</i>
                        Customizable
                      </li>
                      <li>
                        <i className="feature-icon feature-yes">✓</i>
                        SEO Optimized
                      </li>
                    </ul>
                  </div>
                  
                  <div className="template-actions">
                    <button 
                      className="btn btn-primary btn-block"
                      onClick={onUseTemplate}
                    >
                      Use This Template
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="preview-main">
                {renderPreview()}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplatePreviewModal;
