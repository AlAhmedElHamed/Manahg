import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  getEmailTemplateById, 
  createEmailTemplate, 
  updateEmailTemplate, 
  getEmailProviders,
  sendTestEmail
} from '../../services/schoolService';
import './EmailTemplateEditor.css';

const EmailTemplateEditor = () => {
  const { templateId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation(['email', 'common']);
  const isEditing = !!templateId;
  
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [providers, setProviders] = useState([]);
  const [loadingProviders, setLoadingProviders] = useState(true);
  
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    description: '',
    type: 'custom',
    content: '',
    previewText: '',
    providerId: '',
    isActive: true
  });
  
  const [editorView, setEditorView] = useState('design'); 
const fetchProviders = useCallback(async () => {
    try {
      setLoadingProviders(true);
      const providersData = await getEmailProviders();
      setProviders(providersData || []);
    } catch (err) {
      console.error('Error fetching providers:', err);
      setError(t('email:providersLoadError', 'Failed to load email providers. Some features may be limited.'));
    } finally {
      setLoadingProviders(false);
    }
  }, [t]);// 'design', 'code', or 'preview'
  
  useEffect(() => {
    fetchProviders();
    
    if (isEditing) {
      fetchTemplate();
    }
  }, [templateId, fetchProviders]);
  
  
  
  const fetchTemplate = async () => {
    try {
      setLoading(true);
      const template = await getEmailTemplateById(templateId);
      
      setFormData({
        name: template.name || '',
        subject: template.subject || '',
        description: template.description || '',
        type: template.type || 'custom',
        content: template.content || '',
        previewText: template.previewText || '',
        providerId: template.providerId || '',
        isActive: template.isActive !== false
      });
      
      setError('');
    } catch (err) {
      console.error('Error fetching template:', err);
      setError(t('email:templateLoadError', 'Failed to load template details. Please try again.'));
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  const handleContentChange = (content) => {
    setFormData(prevData => ({
      ...prevData,
      content
    }));
  };
  
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError(t('email:templateNameRequired', 'Template name is required.'));
      return false;
    }
    
    if (!formData.subject.trim()) {
      setError(t('email:subjectRequired', 'Email subject is required.'));
      return false;
    }
    
    if (!formData.content.trim()) {
      setError(t('email:contentRequired', 'Template content cannot be empty.'));
      return false;
    }
    
    return true;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setSaving(true);
      setError('');
      
      let savedTemplate;
      
      if (isEditing) {
        savedTemplate = await updateEmailTemplate(templateId, formData);
        navigate('/email-marketing/templates', { 
          state: { 
            success: true, 
            message: t('email:templateUpdateSuccess', 'Template updated successfully!') 
          } 
        });
      } else {
        savedTemplate = await createEmailTemplate(formData);
        navigate('/email-marketing/templates', { 
          state: { 
            success: true, 
            message: t('email:templateCreateSuccess', 'Template created successfully!') 
          } 
        });
      }
    } catch (err) {
      console.error('Error saving template:', err);
      setError(t('email:templateSaveError', 'Failed to {{action}} template. Please try again.', {
        action: isEditing ? t('common:update', 'update') : t('common:create', 'create')
      }));
      setSaving(false);
    }
  };
  
  const handlePreview = () => {
    setEditorView('preview');
  };
  
  // Placeholder for a simple WYSIWYG editor
  // In a real implementation, you would integrate a proper email editor like TinyMCE, CKEditor, etc.
  const SimpleEditor = () => {
    return (
      <div className="simple-editor">
        <div className="editor-toolbar">
          <button type="button" title="Bold" onClick={() => handleFormatText('bold')}>
            <i className="fas fa-bold"></i>
          </button>
          <button type="button" title="Italic" onClick={() => handleFormatText('italic')}>
            <i className="fas fa-italic"></i>
          </button>
          <button type="button" title="Underline" onClick={() => handleFormatText('underline')}>
            <i className="fas fa-underline"></i>
          </button>
          <div className="toolbar-divider"></div>
          <button type="button" title="Heading" onClick={() => handleFormatText('heading')}>
            <i className="fas fa-heading"></i>
          </button>
          <button type="button" title="Paragraph" onClick={() => handleFormatText('paragraph')}>
            <i className="fas fa-paragraph"></i>
          </button>
          <div className="toolbar-divider"></div>
          <button type="button" title="Link" onClick={() => handleFormatText('link')}>
            <i className="fas fa-link"></i>
          </button>
          <button type="button" title="Image" onClick={() => handleFormatText('image')}>
            <i className="fas fa-image"></i>
          </button>
          <button type="button" title="Button" onClick={() => handleFormatText('button')}>
            <i className="fas fa-square"></i>
          </button>
          <div className="toolbar-divider"></div>
          <button type="button" title="Align Left" onClick={() => handleFormatText('alignLeft')}>
            <i className="fas fa-align-left"></i>
          </button>
          <button type="button" title="Align Center" onClick={() => handleFormatText('alignCenter')}>
            <i className="fas fa-align-center"></i>
          </button>
          <button type="button" title="Align Right" onClick={() => handleFormatText('alignRight')}>
            <i className="fas fa-align-right"></i>
          </button>
        </div>
        
        <div 
          className="editor-content" 
          contentEditable={true}
          dangerouslySetInnerHTML={{ __html: formData.content }}
          onBlur={(e) => handleContentChange(e.target.innerHTML)}
        ></div>
      </div>
    );
  };
  
  const handleFormatText = (format) => {
    // This is a simplified implementation
    // In a real app, you would use a proper editor library
    
    let newContent = formData.content;
    
    switch (format) {
      case 'bold':
        newContent += '<strong>Bold text</strong>';
        break;
      case 'italic':
        newContent += '<em>Italic text</em>';
        break;
      case 'underline':
        newContent += '<u>Underlined text</u>';
        break;
      case 'heading':
        newContent += '<h2>Heading</h2>';
        break;
      case 'paragraph':
        newContent += '<p>Paragraph text</p>';
        break;
      case 'link':
        newContent += '<a href="https://example.com">Link text</a>';
        break;
      case 'image':
        newContent += '<img src="https://picsum.photos/600/200" alt="Image" style="max-width: 100%;">';
        break;
      case 'button':
        newContent += '<a href="#" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 4px;">Button</a>';
        break;
      case 'alignLeft':
        newContent += '<div style="text-align: left;">Left aligned text</div>';
        break;
      case 'alignCenter':
        newContent += '<div style="text-align: center;">Center aligned text</div>';
        break;
      case 'alignRight':
        newContent += '<div style="text-align: right;">Right aligned text</div>';
        break;
      default:
        break;
    }
    
    handleContentChange(newContent);
  };
  
  const CodeView = () => {
    return (
      <div className="code-view">
        <textarea
          name="content"
          value={formData.content}
          onChange={handleInputChange}
          placeholder="Enter HTML content for your email template..."
          rows="20"
        ></textarea>
      </div>
    );
  };
  
  const PreviewView = () => {
    return (
      <div className="preview-container">
        <div className="preview-header">
          <div className="preview-subject">{formData.subject || 'Email Subject'}</div>
          <div className="preview-from">From: Your Name &lt;your@email.com&gt;</div>
          <div className="preview-to">To: Recipient &lt;recipient@email.com&gt;</div>
        </div>
        
        <div className="preview-content">
          <div dangerouslySetInnerHTML={{ __html: formData.content }}></div>
        </div>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="email-template-editor loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading template editor...</p>
      </div>
    );
  }
  
  return (
    <div className="email-template-editor">
      <div className="editor-header">
        <div className="header-content">
          <h1>{isEditing ? t('email:editTemplate', 'Edit Email Template') : t('email:createTemplate', 'Create Email Template')}</h1>
          <p>{isEditing ? t('email:updateTemplateDesc', 'Update your email template details and content.') : t('email:newTemplateDesc', 'Design a new email template for your marketing campaigns.')}</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate('/email-marketing/templates')}
          >
            <i className="fas fa-times"></i> Cancel
          </button>
          <button 
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? (
              <><i className="fas fa-spinner fa-spin"></i> Saving...</>
            ) : (
              <><i className="fas fa-save"></i> {isEditing ? 'Update Template' : 'Save Template'}</>
            )}
          </button>
        </div>
      </div>
      
      {error && (
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle"></i> {error}
          <button className="close-btn" onClick={() => setError('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      <div className="editor-container">
        <div className="template-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Template Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter a name for your template"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="type">Template Type</label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleInputChange}
              >
                <option value="welcome">Welcome</option>
                <option value="newsletter">Newsletter</option>
                <option value="promotional">Promotional</option>
                <option value="announcement">Announcement</option>
                <option value="follow-up">Follow-up</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="subject">Email Subject</label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleInputChange}
              placeholder="Enter the subject line for your email"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="previewText">Preview Text</label>
            <input
              type="text"
              id="previewText"
              name="previewText"
              value={formData.previewText}
              onChange={handleInputChange}
              placeholder="Enter preview text (shown in email clients)"
            />
            <small>This text appears in email clients after the subject line.</small>
          </div>
          
          <div className="form-group">
            <label htmlFor="description">Template Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter a description for your template"
              rows="2"
            ></textarea>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="providerId">Email Provider</label>
              <select
                id="providerId"
                name="providerId"
                value={formData.providerId}
                onChange={handleInputChange}
                disabled={loadingProviders}
              >
                <option value="">No specific provider</option>
                {providers.map(provider => (
                  <option key={provider._id} value={provider._id}>
                    {provider.providerName}
                  </option>
                ))}
              </select>
              <small>Select a provider if this template is specific to a particular email service.</small>
            </div>
            
            <div className="form-group checkbox">
              <label>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                />
                Active
              </label>
              <small>Inactive templates won't be available for campaigns.</small>
            </div>
          </div>
        </div>
        
        <div className="template-editor">
          <div className="editor-tabs">
            <button 
              className={`tab-btn ${editorView === 'design' ? 'active' : ''}`}
              onClick={() => setEditorView('design')}
            >
              <i className="fas fa-paint-brush"></i> Design
            </button>
            <button 
              className={`tab-btn ${editorView === 'code' ? 'active' : ''}`}
              onClick={() => setEditorView('code')}
            >
              <i className="fas fa-code"></i> HTML
            </button>
            <button 
              className={`tab-btn ${editorView === 'preview' ? 'active' : ''}`}
              onClick={() => setEditorView('preview')}
            >
              <i className="fas fa-eye"></i> Preview
            </button>
          </div>
          
          <div className="editor-content-container">
            {editorView === 'design' && <SimpleEditor />}
            {editorView === 'code' && <CodeView />}
            {editorView === 'preview' && <PreviewView />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailTemplateEditor;
