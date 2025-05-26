import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUpload, FaEdit, FaSave, FaTimes, FaCode } from 'react-icons/fa';

const BrandingCustomization = ({ data }) => {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    primaryColor: data.primaryColor,
    secondaryColor: data.secondaryColor,
    fontFamily: data.fontFamily,
    logo: data.logo,
    favicon: data.favicon,
    customCss: data.customCss
  });
  const [successMessage, setSuccessMessage] = useState('');
  const [showCssEditor, setShowCssEditor] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real application, this would be an API call to update the branding
    console.log('Updated branding data:', formData);
    
    // Show success message
    setSuccessMessage(t('school.brandingUpdateSuccess', 'Branding updated successfully!'));
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
    
    setIsEditing(false);
    setShowCssEditor(false);
  };

  const handleCancel = () => {
    // Reset form data to original values
    setFormData({
      primaryColor: data.primaryColor,
      secondaryColor: data.secondaryColor,
      fontFamily: data.fontFamily,
      logo: data.logo,
      favicon: data.favicon,
      customCss: data.customCss
    });
    setIsEditing(false);
    setShowCssEditor(false);
  };

  const handleImageUpload = (e, imageType) => {
    const file = e.target.files[0];
    if (file) {
      // In a real application, this would upload the file to a server
      // For now, we'll just create a local URL
      const imageUrl = URL.createObjectURL(file);
      setFormData({
        ...formData,
        [imageType]: imageUrl
      });
    }
  };

  const fontOptions = [
    'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 
    'Source Sans Pro', 'Raleway', 'Nunito', 'Merriweather', 'Playfair Display'
  ];

  return (
    <div className="branding-customization">
      <div className="settings-header">
        <h2>{t('school.brandingCustomization', 'Branding Customization')}</h2>
        {!isEditing ? (
          <button 
            className="edit-button"
            onClick={() => setIsEditing(true)}
          >
            <FaEdit /> {t('common.edit', 'Edit')}
          </button>
        ) : (
          <div className="button-group">
            <button 
              className="cancel-button"
              onClick={handleCancel}
            >
              <FaTimes /> {t('common.cancel', 'Cancel')}
            </button>
            <button 
              className="save-button"
              onClick={handleSubmit}
            >
              <FaSave /> {t('common.save', 'Save')}
            </button>
          </div>
        )}
      </div>

      {successMessage && (
        <div className="success-message">
          {successMessage}
        </div>
      )}

      <div className="branding-preview">
        <h3>{t('school.brandingPreview', 'Branding Preview')}</h3>
        <div 
          className="preview-container"
          style={{
            fontFamily: formData.fontFamily,
            '--primary-color': formData.primaryColor,
            '--secondary-color': formData.secondaryColor
          }}
        >
          <div className="preview-header" style={{ backgroundColor: formData.primaryColor }}>
            <div className="preview-logo">
              <img src={formData.logo} alt="Logo" />
            </div>
            <div className="preview-nav">
              <div className="preview-nav-item">Home</div>
              <div className="preview-nav-item">Courses</div>
              <div className="preview-nav-item">Teachers</div>
              <div className="preview-nav-item">About</div>
            </div>
          </div>
          <div className="preview-content">
            <h1 style={{ color: formData.primaryColor }}>Welcome to Your School</h1>
            <p>This is a preview of how your branding will look.</p>
            <button style={{ backgroundColor: formData.secondaryColor }}>
              Action Button
            </button>
          </div>
        </div>
      </div>

      <form className="branding-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="primaryColor">{t('school.primaryColor', 'Primary Color')}</label>
            <div className="color-input-container">
              <input
                type="color"
                id="primaryColor"
                name="primaryColor"
                value={formData.primaryColor}
                onChange={handleChange}
                disabled={!isEditing}
                className={isEditing ? 'editable color-picker' : 'color-picker'}
              />
              <input
                type="text"
                value={formData.primaryColor}
                onChange={handleChange}
                name="primaryColor"
                disabled={!isEditing}
                className={isEditing ? 'editable color-text' : 'color-text'}
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="secondaryColor">{t('school.secondaryColor', 'Secondary Color')}</label>
            <div className="color-input-container">
              <input
                type="color"
                id="secondaryColor"
                name="secondaryColor"
                value={formData.secondaryColor}
                onChange={handleChange}
                disabled={!isEditing}
                className={isEditing ? 'editable color-picker' : 'color-picker'}
              />
              <input
                type="text"
                value={formData.secondaryColor}
                onChange={handleChange}
                name="secondaryColor"
                disabled={!isEditing}
                className={isEditing ? 'editable color-text' : 'color-text'}
              />
            </div>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="fontFamily">{t('school.fontFamily', 'Font Family')}</label>
            <select
              id="fontFamily"
              name="fontFamily"
              value={formData.fontFamily}
              onChange={handleChange}
              disabled={!isEditing}
              className={isEditing ? 'editable' : ''}
            >
              {fontOptions.map((font) => (
                <option key={font} value={font} style={{ fontFamily: font }}>
                  {font}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group image-upload-group">
            <label>{t('school.logo', 'Logo')}</label>
            <div className="image-preview-container">
              <img 
                src={formData.logo} 
                alt={t('school.logo', 'Logo')}
                className="image-preview"
              />
              {isEditing && (
                <div className="image-upload-overlay">
                  <label htmlFor="logoUpload" className="upload-button">
                    <FaUpload /> {t('common.upload', 'Upload')}
                  </label>
                  <input
                    type="file"
                    id="logoUpload"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'logo')}
                    style={{ display: 'none' }}
                  />
                </div>
              )}
            </div>
            <p className="help-text">{t('school.logoHelp', 'Recommended size: 200x200px')}</p>
          </div>
          
          <div className="form-group image-upload-group">
            <label>{t('school.favicon', 'Favicon')}</label>
            <div className="image-preview-container favicon-container">
              <img 
                src={formData.favicon} 
                alt={t('school.favicon', 'Favicon')}
                className="image-preview favicon-preview"
              />
              {isEditing && (
                <div className="image-upload-overlay">
                  <label htmlFor="faviconUpload" className="upload-button">
                    <FaUpload /> {t('common.upload', 'Upload')}
                  </label>
                  <input
                    type="file"
                    id="faviconUpload"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'favicon')}
                    style={{ display: 'none' }}
                  />
                </div>
              )}
            </div>
            <p className="help-text">{t('school.faviconHelp', 'Recommended size: 32x32px')}</p>
          </div>
        </div>

        <div className="form-group full-width">
          <div className="custom-css-header">
            <label htmlFor="customCss">{t('school.customCss', 'Custom CSS')}</label>
            {isEditing && (
              <button 
                type="button" 
                className="toggle-css-button"
                onClick={() => setShowCssEditor(!showCssEditor)}
              >
                <FaCode /> {showCssEditor ? t('common.hide', 'Hide') : t('common.show', 'Show')} CSS Editor
              </button>
            )}
          </div>
          
          {(isEditing && showCssEditor) && (
            <textarea
              id="customCss"
              name="customCss"
              value={formData.customCss}
              onChange={handleChange}
              className="editable css-editor"
              rows="10"
              placeholder=".your-custom-class {
  property: value;
}"
            ></textarea>
          )}
          
          {(!isEditing || !showCssEditor) && formData.customCss && (
            <div className="css-preview">
              <pre>{formData.customCss}</pre>
            </div>
          )}
          
          {(!isEditing || !showCssEditor) && !formData.customCss && (
            <p className="no-css-message">{t('school.noCss', 'No custom CSS defined.')}</p>
          )}
        </div>
      </form>
    </div>
  );
};

export default BrandingCustomization;
