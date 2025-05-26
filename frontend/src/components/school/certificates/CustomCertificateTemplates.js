import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaPlus, FaCertificate, FaEdit, FaTrash, FaCopy, 
  FaDownload, FaEye, FaImage, FaFont, FaSignature, 
  FaCalendarAlt, FaQrcode, FaUndo, FaRedo, FaSave
} from 'react-icons/fa';
import './certificates.css';

const CustomCertificateTemplates = () => {
  const { t } = useTranslation();
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    // Load mock templates
    const mockTemplates = generateMockTemplates();
    setTemplates(mockTemplates);
    if (mockTemplates.length > 0) {
      setSelectedTemplate(mockTemplates[0]);
    }
  }, []);

  const generateMockTemplates = () => {
    return [
      {
        id: 'template-1',
        name: 'Classic Certificate',
        description: 'A traditional certificate design with elegant borders',
        thumbnail: 'classic-thumbnail.jpg',
        background: 'classic-bg.jpg',
        orientation: 'landscape',
        elements: [
          {
            id: 'title-1',
            type: 'text',
            content: 'Certificate of Completion',
            position: { x: 400, y: 100 },
            style: { fontSize: '36px', fontFamily: 'Georgia', color: '#333', textAlign: 'center', fontWeight: 'bold' }
          },
          {
            id: 'recipient-1',
            type: 'variable',
            variableName: 'student.name',
            position: { x: 400, y: 200 },
            style: { fontSize: '28px', fontFamily: 'Georgia', color: '#333', textAlign: 'center', fontStyle: 'italic' }
          },
          {
            id: 'text-1',
            type: 'text',
            content: 'has successfully completed',
            position: { x: 400, y: 250 },
            style: { fontSize: '18px', fontFamily: 'Georgia', color: '#333', textAlign: 'center' }
          },
          {
            id: 'course-1',
            type: 'variable',
            variableName: 'course.name',
            position: { x: 400, y: 300 },
            style: { fontSize: '24px', fontFamily: 'Georgia', color: '#333', textAlign: 'center', fontWeight: 'bold' }
          },
          {
            id: 'date-1',
            type: 'variable',
            variableName: 'certificate.date',
            position: { x: 400, y: 350 },
            style: { fontSize: '18px', fontFamily: 'Georgia', color: '#333', textAlign: 'center' }
          },
          {
            id: 'signature-1',
            type: 'image',
            src: 'signature.png',
            position: { x: 250, y: 400 },
            size: { width: 150, height: 50 }
          },
          {
            id: 'signature-name-1',
            type: 'variable',
            variableName: 'instructor.name',
            position: { x: 250, y: 460 },
            style: { fontSize: '16px', fontFamily: 'Georgia', color: '#333', textAlign: 'center' }
          },
          {
            id: 'signature-title-1',
            type: 'text',
            content: 'Instructor',
            position: { x: 250, y: 480 },
            style: { fontSize: '14px', fontFamily: 'Georgia', color: '#666', textAlign: 'center' }
          },
          {
            id: 'logo-1',
            type: 'image',
            src: 'school-logo.png',
            position: { x: 550, y: 400 },
            size: { width: 100, height: 100 }
          },
          {
            id: 'qr-1',
            type: 'qrcode',
            content: 'certificate.verificationUrl',
            position: { x: 700, y: 450 },
            size: { width: 80, height: 80 }
          }
        ],
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        id: 'template-2',
        name: 'Modern Certificate',
        description: 'A clean, modern design with minimalist styling',
        thumbnail: 'modern-thumbnail.jpg',
        background: 'modern-bg.jpg',
        orientation: 'landscape',
        elements: [
          {
            id: 'title-2',
            type: 'text',
            content: 'Certificate of Achievement',
            position: { x: 400, y: 100 },
            style: { fontSize: '36px', fontFamily: 'Helvetica', color: '#2c3e50', textAlign: 'center', fontWeight: 'bold' }
          },
          // Additional elements would be defined here
        ],
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        id: 'template-3',
        name: 'Corporate Certificate',
        description: 'Professional design for business courses',
        thumbnail: 'corporate-thumbnail.jpg',
        background: 'corporate-bg.jpg',
        orientation: 'landscape',
        elements: [
          {
            id: 'title-3',
            type: 'text',
            content: 'Professional Certification',
            position: { x: 400, y: 100 },
            style: { fontSize: '36px', fontFamily: 'Arial', color: '#1a5276', textAlign: 'center', fontWeight: 'bold' }
          },
          // Additional elements would be defined here
        ],
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      }
    ];
  };

  const handleCreateTemplate = () => {
    const newTemplate = {
      id: `template-${Date.now()}`,
      name: 'New Certificate Template',
      description: 'Add a description for this template',
      thumbnail: 'default-thumbnail.jpg',
      background: 'default-bg.jpg',
      orientation: 'landscape',
      elements: [
        {
          id: `title-${Date.now()}`,
          type: 'text',
          content: 'Certificate Title',
          position: { x: 400, y: 100 },
          style: { fontSize: '36px', fontFamily: 'Arial', color: '#333', textAlign: 'center', fontWeight: 'bold' }
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setTemplates([...templates, newTemplate]);
    setSelectedTemplate(newTemplate);
    setIsEditing(true);
  };

  const handleEditTemplate = () => {
    setIsEditing(true);
  };

  const handleSaveTemplate = () => {
    // In a real implementation, this would save to a database
    const updatedTemplates = templates.map(template => 
      template.id === selectedTemplate.id ? 
        { ...selectedTemplate, updatedAt: new Date() } : 
        template
    );
    
    setTemplates(updatedTemplates);
    setIsEditing(false);
  };

  const handleDeleteTemplate = (templateId) => {
    if (window.confirm(t('Are you sure you want to delete this template? This action cannot be undone.'))) {
      const updatedTemplates = templates.filter(template => template.id !== templateId);
      setTemplates(updatedTemplates);
      
      if (selectedTemplate && selectedTemplate.id === templateId) {
        setSelectedTemplate(updatedTemplates.length > 0 ? updatedTemplates[0] : null);
        setIsEditing(false);
      }
    }
  };

  const handleDuplicateTemplate = (template) => {
    const duplicatedTemplate = {
      ...template,
      id: `template-${Date.now()}`,
      name: `${template.name} (Copy)`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setTemplates([...templates, duplicatedTemplate]);
    setSelectedTemplate(duplicatedTemplate);
  };

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setIsEditing(false);
  };

  const handlePreview = () => {
    setShowPreview(true);
  };

  const closePreview = () => {
    setShowPreview(false);
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="certificate-templates-container">
      <div className="page-header">
        <h1 className="page-title">{t('Custom Certificate Templates')}</h1>
        <p className="page-description">
          {t('Create and manage certificate templates for your courses and programs.')}
        </p>
      </div>

      <div className="templates-actions">
        <button 
          className="btn btn-primary" 
          onClick={handleCreateTemplate}
        >
          <FaPlus className="icon" /> {t('Create New Template')}
        </button>
      </div>

      <div className="templates-content">
        <div className="templates-gallery">
          <h2 className="section-title">{t('Certificate Templates')}</h2>
          <div className="templates-grid">
            {templates.map(template => (
              <div 
                key={template.id} 
                className={`template-card ${selectedTemplate && selectedTemplate.id === template.id ? 'selected' : ''}`}
                onClick={() => handleSelectTemplate(template)}
              >
                <div className="template-thumbnail">
                  <FaCertificate className="thumbnail-placeholder" />
                </div>
                <div className="template-info">
                  <h3 className="template-name">{template.name}</h3>
                  <p className="template-description">{template.description}</p>
                  <div className="template-meta">
                    <span className="template-date">
                      {t('Updated')}: {formatDate(template.updatedAt)}
                    </span>
                  </div>
                </div>
                <div className="template-actions">
                  <button 
                    className="btn-icon" 
                    title={t('Edit')}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectTemplate(template);
                      handleEditTemplate();
                    }}
                  >
                    <FaEdit />
                  </button>
                  <button 
                    className="btn-icon" 
                    title={t('Duplicate')}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDuplicateTemplate(template);
                    }}
                  >
                    <FaCopy />
                  </button>
                  <button 
                    className="btn-icon" 
                    title={t('Delete')}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteTemplate(template.id);
                    }}
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedTemplate && (
          <div className="template-editor-container">
            <div className="editor-header">
              <h2 className="section-title">
                {isEditing ? t('Edit Template') : t('Template Details')}
              </h2>
              <div className="editor-actions">
                {isEditing ? (
                  <>
                    <button 
                      className="btn btn-primary" 
                      onClick={handleSaveTemplate}
                    >
                      <FaSave className="icon" /> {t('Save')}
                    </button>
                    <button 
                      className="btn btn-outline" 
                      onClick={() => setIsEditing(false)}
                    >
                      <FaUndo className="icon" /> {t('Cancel')}
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      className="btn btn-primary" 
                      onClick={handleEditTemplate}
                    >
                      <FaEdit className="icon" /> {t('Edit')}
                    </button>
                    <button 
                      className="btn btn-outline" 
                      onClick={handlePreview}
                    >
                      <FaEye className="icon" /> {t('Preview')}
                    </button>
                    <button 
                      className="btn btn-outline" 
                      onClick={() => console.log('Export template')}
                    >
                      <FaDownload className="icon" /> {t('Export')}
                    </button>
                  </>
                )}
              </div>
            </div>

            {isEditing ? (
              <div className="template-edit-form">
                <div className="form-group">
                  <label className="form-label">{t('Template Name')}:</label>
                  <input 
                    type="text" 
                    className="form-control"
                    value={selectedTemplate.name}
                    onChange={(e) => setSelectedTemplate({
                      ...selectedTemplate,
                      name: e.target.value
                    })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('Description')}:</label>
                  <textarea 
                    className="form-control"
                    value={selectedTemplate.description}
                    onChange={(e) => setSelectedTemplate({
                      ...selectedTemplate,
                      description: e.target.value
                    })}
                    rows="2"
                  ></textarea>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('Orientation')}:</label>
                  <select 
                    className="form-control"
                    value={selectedTemplate.orientation}
                    onChange={(e) => setSelectedTemplate({
                      ...selectedTemplate,
                      orientation: e.target.value
                    })}
                  >
                    <option value="landscape">{t('Landscape')}</option>
                    <option value="portrait">{t('Portrait')}</option>
                  </select>
                </div>

                <div className="certificate-canvas-container">
                  <div className={`certificate-canvas ${selectedTemplate.orientation}`}>
                    <div className="canvas-placeholder">
                      <p>{t('Certificate Editor')}</p>
                      <p className="placeholder-note">{t('In a real implementation, this would be an interactive canvas for designing certificates')}</p>
                    </div>
                  </div>
                </div>

                <div className="editor-tools">
                  <div className="tools-section">
                    <h3 className="tools-title">{t('Add Elements')}</h3>
                    <div className="tools-buttons">
                      <button className="tool-button">
                        <FaFont className="tool-icon" />
                        <span className="tool-label">{t('Text')}</span>
                      </button>
                      <button className="tool-button">
                        <FaImage className="tool-icon" />
                        <span className="tool-label">{t('Image')}</span>
                      </button>
                      <button className="tool-button">
                        <FaSignature className="tool-icon" />
                        <span className="tool-label">{t('Signature')}</span>
                      </button>
                      <button className="tool-button">
                        <FaCalendarAlt className="tool-icon" />
                        <span className="tool-label">{t('Date')}</span>
                      </button>
                      <button className="tool-button">
                        <FaQrcode className="tool-icon" />
                        <span className="tool-label">{t('QR Code')}</span>
                      </button>
                    </div>
                  </div>

                  <div className="tools-section">
                    <h3 className="tools-title">{t('Available Variables')}</h3>
                    <div className="variables-list">
                      <span className="variable-tag">{'{{student.name}}'}</span>
                      <span className="variable-tag">{'{{course.name}}'}</span>
                      <span className="variable-tag">{'{{certificate.date}}'}</span>
                      <span className="variable-tag">{'{{instructor.name}}'}</span>
                      <span className="variable-tag">{'{{school.name}}'}</span>
                      <span className="variable-tag">{'{{certificate.id}}'}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="template-details">
                <div className="details-grid">
                  <div className="details-item">
                    <span className="details-label">{t('Name')}:</span>
                    <span className="details-value">{selectedTemplate.name}</span>
                  </div>
                  <div className="details-item">
                    <span className="details-label">{t('Description')}:</span>
                    <span className="details-value">{selectedTemplate.description}</span>
                  </div>
                  <div className="details-item">
                    <span className="details-label">{t('Orientation')}:</span>
                    <span className="details-value">{selectedTemplate.orientation}</span>
                  </div>
                  <div className="details-item">
                    <span className="details-label">{t('Created')}:</span>
                    <span className="details-value">{formatDate(selectedTemplate.createdAt)}</span>
                  </div>
                  <div className="details-item">
                    <span className="details-label">{t('Last Updated')}:</span>
                    <span className="details-value">{formatDate(selectedTemplate.updatedAt)}</span>
                  </div>
                </div>

                <div className="template-preview-container">
                  <div className={`template-preview ${selectedTemplate.orientation}`}>
                    <div className="preview-placeholder">
                      <FaCertificate className="preview-icon" />
                      <p>{t('Certificate Preview')}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Certificate Preview Modal */}
      {showPreview && selectedTemplate && (
        <div className="modal-overlay">
          <div className="modal-container certificate-preview-modal">
            <div className="modal-header">
              <h2>{t('Certificate Preview')}</h2>
              <button className="close-button" onClick={closePreview}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="certificate-preview-wrapper">
                <div className={`certificate-full-preview ${selectedTemplate.orientation}`}>
                  <div className="preview-placeholder">
                    <FaCertificate className="preview-icon" />
                    <p>{t('Certificate Preview')}</p>
                    <p className="placeholder-note">{t('In a real implementation, this would show a rendered certificate with sample data')}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={closePreview}
              >
                {t('Close')}
              </button>
              <button 
                className="btn btn-primary" 
                onClick={() => console.log('Download certificate')}
              >
                <FaDownload className="icon" /> {t('Download PDF')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomCertificateTemplates;
