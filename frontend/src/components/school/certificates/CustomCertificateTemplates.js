import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaCertificate, FaPlus, FaEdit, FaTrash, 
  FaCopy, FaSearch, FaSpinner, FaExclamationTriangle,
  FaSave, FaTimes
} from 'react-icons/fa';
import { 
  getCertificateTemplates,
  createCertificateTemplate,
  updateCertificateTemplate,
  deleteCertificateTemplate,
  duplicateCertificateTemplate
} from '../../../services/schoolService';
import './certificates.css';

// Template Form Component
const TemplateForm = ({ initialData = {}, onSubmit, onCancel }) => {
  const { t } = useTranslation('courses');
  const [formData, setFormData] = useState({
    name: initialData.name || '',
    description: initialData.description || '',
    html: initialData.html || '',
    css: initialData.css || '',
    isDefault: initialData.isDefault || false,
    variables: initialData.variables || [],
    orientation: initialData.orientation || 'landscape',
    paperSize: initialData.paperSize || 'a4'
  });
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };
  
  return (
    <form className="template-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="name">{t('Template Name')} *</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          placeholder={t('Enter template name')}
        />
      </div>
      
      <div className="form-group">
        <label htmlFor="description">{t('Description')}</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder={t('Enter template description')}
          rows={3}
        />
      </div>
      
      <div className="form-group">
        <label htmlFor="html">{t('HTML Template')} *</label>
        <textarea
          id="html"
          name="html"
          value={formData.html}
          onChange={handleChange}
          placeholder={t('Enter HTML template code')}
          rows={10}
          required
        />
        <p className="form-help">{t('Use {{variable}} syntax for dynamic content')}</p>
      </div>
      
      <div className="form-group">
        <label htmlFor="css">{t('CSS Styles')}</label>
        <textarea
          id="css"
          name="css"
          value={formData.css}
          onChange={handleChange}
          placeholder={t('Enter CSS styles')}
          rows={6}
        />
      </div>
      
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="orientation">{t('Orientation')}</label>
          <select
            id="orientation"
            name="orientation"
            value={formData.orientation}
            onChange={handleChange}
          >
            <option value="landscape">{t('Landscape')}</option>
            <option value="portrait">{t('Portrait')}</option>
          </select>
        </div>
        
        <div className="form-group">
          <label htmlFor="paperSize">{t('Paper Size')}</label>
          <select
            id="paperSize"
            name="paperSize"
            value={formData.paperSize}
            onChange={handleChange}
          >
            <option value="a4">{t('A4')}</option>
            <option value="letter">{t('Letter')}</option>
            <option value="legal">{t('Legal')}</option>
          </select>
        </div>
      </div>
      
      <div className="form-group checkbox-group">
        <input
          type="checkbox"
          id="isDefault"
          name="isDefault"
          checked={formData.isDefault}
          onChange={handleChange}
        />
        <label htmlFor="isDefault">{t('Set as default template')}</label>
      </div>
      
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          <FaTimes className="icon" /> {t('Cancel')}
        </button>
        <button type="submit" className="btn btn-primary">
          <FaSave className="icon" /> {t('Save Template')}
        </button>
      </div>
    </form>
  );
};

// Main Component
const CustomCertificateTemplates = () => {
  const { t } = useTranslation('courses');
  
  // State variables
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Fetch templates on component mount
  useEffect(() => {
    fetchTemplates();
  }, []);
  
  // Function to fetch templates from API
  const fetchTemplates = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const templatesData = await getCertificateTemplates();
      setTemplates(templatesData);
      
      if (templatesData.length > 0 && !selectedTemplate) {
        setSelectedTemplate(templatesData[0]);
      }
    } catch (err) {
      console.error('Error fetching certificate templates:', err);
      setError('Failed to load certificate templates. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Template management functions
  const handleCreateTemplate = async (templateData) => {
    try {
      setIsLoading(true);
      await createCertificateTemplate(templateData);
      // Close the creation modal
      setIsCreating(false);
      // Refresh the template list
      await fetchTemplates();
      // Show success message
      alert(t('Template created successfully'));
    } catch (err) {
      console.error('Error creating template:', err);
      setError('Failed to create template. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleUpdateTemplate = async (templateData) => {
    try {
      setIsLoading(true);
      await updateCertificateTemplate(selectedTemplate.id, templateData);
      // Close the editing modal
      setIsEditing(false);
      // Refresh the template list
      await fetchTemplates();
      // Show success message
      alert(t('Template updated successfully'));
    } catch (err) {
      console.error('Error updating template:', err);
      setError('Failed to update template. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleEditTemplate = (template) => {
    setSelectedTemplate(template);
    setIsEditing(true);
  };
  
  const handleDuplicateTemplate = async (templateId) => {
    try {
      setIsLoading(true);
      await duplicateCertificateTemplate(templateId);
      // Refresh the template list
      await fetchTemplates();
      // Show success message
      alert(t('Template duplicated successfully'));
    } catch (err) {
      console.error('Error duplicating template:', err);
      setError('Failed to duplicate template. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDeleteTemplate = async (templateId) => {
    // Confirm before deleting
    if (window.confirm(t('Are you sure you want to delete this template? This action cannot be undone.'))) {
      try {
        setIsLoading(true);
        await deleteCertificateTemplate(templateId);
        // Refresh the template list
        await fetchTemplates();
        // Reset selected template if it was deleted
        if (selectedTemplate && selectedTemplate.id === templateId) {
          setSelectedTemplate(null);
        }
        // Show success message
        alert(t('Template deleted successfully'));
      } catch (err) {
        console.error('Error deleting template:', err);
        setError('Failed to delete template. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };
  
  // Filter templates based on search query
  const filteredTemplates = templates.filter(template => 
    template.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  return (
    <div className="certificate-templates-container">
      <div className="page-header">
        <h1 className="page-title">{t('Custom Certificate Templates')}</h1>
        <p className="page-description">
          {t('Create and manage custom certificate templates for your courses.')}
        </p>
      </div>
      
      {/* Loading and error states */}
      {isLoading && (
        <div className="loading-indicator">
          <FaSpinner className="spinner" />
          <p>{t('Loading certificate templates...')}</p>
        </div>
      )}
      
      {error && (
        <div className="error-message">
          <FaExclamationTriangle className="icon" />
          <p>{error}</p>
          <button 
            className="btn btn-secondary" 
            onClick={fetchTemplates}
          >
            {t('Try Again')}
          </button>
        </div>
      )}
      
      {!isLoading && !error && (
        <div className="templates-content">
          <div className="templates-actions">
            <div className="search-container">
              <FaSearch className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder={t('Search templates...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button 
              className="btn btn-primary" 
              onClick={() => setIsCreating(true)}
            >
              <FaPlus className="icon" /> {t('Create Template')}
            </button>
          </div>
          
          {filteredTemplates.length === 0 ? (
            <div className="no-templates">
              <FaCertificate className="icon" />
              <p>{t('No certificate templates found.')}</p>
              <button 
                className="btn btn-primary" 
                onClick={() => setIsCreating(true)}
              >
                {t('Create Your First Template')}
              </button>
            </div>
          ) : (
            <div className="templates-list">
              {filteredTemplates.map(template => (
                <div 
                  key={template.id} 
                  className={`template-item ${selectedTemplate && selectedTemplate.id === template.id ? 'selected' : ''}`}
                  onClick={() => setSelectedTemplate(template)}
                >
                  <div className="template-header">
                    <h3 className="template-name">{template.name}</h3>
                    <div className="template-actions">
                      <button 
                        className="btn btn-icon" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditTemplate(template);
                        }}
                        title={t('Edit Template')}
                      >
                        <FaEdit />
                      </button>
                      <button 
                        className="btn btn-icon" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDuplicateTemplate(template.id);
                        }}
                        title={t('Duplicate Template')}
                      >
                        <FaCopy />
                      </button>
                      <button 
                        className="btn btn-icon btn-danger" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTemplate(template.id);
                        }}
                        title={t('Delete Template')}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                  <p className="template-description">{template.description}</p>
                  <div className="template-meta">
                    <span className="template-date">
                      {t('Created')}: {new Date(template.createdAt).toLocaleDateString()}
                    </span>
                    {template.lastModified && (
                      <span className="template-date">
                        {t('Modified')}: {new Date(template.lastModified).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      {/* Template Creation Modal */}
      {isCreating && (
        <div className="template-modal">
          <div className="template-modal-content">
            <h2>{t('Create New Certificate Template')}</h2>
            <TemplateForm 
              onSubmit={handleCreateTemplate} 
              onCancel={() => setIsCreating(false)}
            />
          </div>
        </div>
      )}
      
      {/* Template Editing Modal */}
      {isEditing && selectedTemplate && (
        <div className="template-modal">
          <div className="template-modal-content">
            <h2>{t('Edit Certificate Template')}</h2>
            <TemplateForm 
              initialData={selectedTemplate}
              onSubmit={handleUpdateTemplate} 
              onCancel={() => setIsEditing(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomCertificateTemplates;
