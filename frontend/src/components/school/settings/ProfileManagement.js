import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUpload, FaEdit, FaSave, FaTimes, FaSpinner, FaExclamationTriangle } from 'react-icons/fa';
import { getSchoolInfo, updateSchoolProfile } from '../../../services/schoolService';

const ProfileManagement = () => {
  const { t } = useTranslation('courses');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    description: '',
    foundedYear: '',
    logo: '',
    coverImage: ''
  });
  const [successMessage, setSuccessMessage] = useState('');
  
  // Fetch school profile data when component mounts
  useEffect(() => {
    fetchSchoolInfo();
  }, []);
  
  const fetchSchoolInfo = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await getSchoolInfo();
      if (response && response.data) {
        setFormData({
          name: response.data.name || '',
          type: response.data.type || '',
          address: response.data.address || '',
          phone: response.data.phone || '',
          email: response.data.email || '',
          website: response.data.website || '',
          description: response.data.description || '',
          foundedYear: response.data.foundedYear || '',
          logo: response.data.logo || '',
          coverImage: response.data.coverImage || ''
        });
      }
    } catch (err) {
      console.error('Error fetching school profile:', err);
      setError('Failed to load school profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      await updateSchoolProfile(formData);
      
      // Show success message
      setSuccessMessage(t('school.profileUpdateSuccess', 'Profile updated successfully!'));
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
      
      setIsEditing(false);
    } catch (err) {
      console.error('Error updating school profile:', err);
      setError('Failed to update school profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form data by re-fetching the profile
    fetchSchoolInfo();
    setIsEditing(false);
  };

  const handleImageUpload = async (e, imageType) => {
    const file = e.target.files[0];
    if (file) {
      setIsLoading(true);
      try {
        // Create a FormData object to send the file
        const formDataObj = new FormData();
        formDataObj.append('file', file);
        formDataObj.append('type', imageType);
        
        // In a real implementation, we would upload the file to the server
        // and get back a URL. For now, we'll create a local URL as a placeholder
        // until the API endpoint for image upload is available.
        const imageUrl = URL.createObjectURL(file);
        
        // Update the form data with the new image URL
        setFormData({
          ...formData,
          [imageType]: imageUrl
        });
      } catch (err) {
        console.error(`Error uploading ${imageType}:`, err);
        setError(`Failed to upload ${imageType}. Please try again.`);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="profile-management">
      <div className="settings-header">
        <h2>{t('school.profileManagement', 'Profile Management')}</h2>
        {!isLoading && !isEditing && (
          <button 
            className="edit-button"
            onClick={() => setIsEditing(true)}
          >
            <FaEdit /> {t('common.edit', 'Edit')}
          </button>
        )}
        {!isLoading && isEditing && (
          <div className="button-group">
            <button 
              className="cancel-button"
              onClick={handleCancel}
              disabled={isLoading}
            >
              <FaTimes /> {t('common.cancel', 'Cancel')}
            </button>
            <button 
              className="save-button"
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? <FaSpinner className="spinner" /> : <FaSave />} {t('common.save', 'Save')}
            </button>
          </div>
        )}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="loading-state">
          <FaSpinner className="spinner" />
          <p>{t('common.loading', 'Loading...')}</p>
        </div>
      )}
      
      {/* Error state */}
      {error && (
        <div className="error-message">
          <FaExclamationTriangle className="icon" />
          <p>{error}</p>
          <button onClick={fetchSchoolInfo} className="retry-button">
            {t('common.retry', 'Retry')}
          </button>
        </div>
      )}
      
      {/* Success message */}
      {successMessage && (
        <div className="success-message">
          {successMessage}
        </div>
      )}

      <div className="profile-images">
        <div className="cover-image-container">
          <img 
            src={formData.coverImage} 
            alt={t('school.coverImage', 'Cover Image')}
            className="cover-image"
          />
          {isEditing && (
            <div className="image-upload-overlay">
              <label htmlFor="coverImageUpload" className="upload-button">
                <FaUpload /> {t('common.upload', 'Upload')}
              </label>
              <input
                type="file"
                id="coverImageUpload"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'coverImage')}
                style={{ display: 'none' }}
              />
            </div>
          )}
        </div>
        
        <div className="logo-container">
          <img 
            src={formData.logo} 
            alt={t('school.logo', 'School Logo')}
            className="school-logo"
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
      </div>

      <form className="profile-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="name">{t('school.name', 'School Name')}</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={!isEditing}
              className={isEditing ? 'editable' : ''}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="type">{t('school.type', 'School Type')}</label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              disabled={!isEditing}
              className={isEditing ? 'editable' : ''}
            >
              <option value="K-12 School">K-12 School</option>
              <option value="Higher Education">Higher Education</option>
              <option value="Vocational School">Vocational School</option>
              <option value="Language School">Language School</option>
              <option value="Online Academy">Online Academy</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="email">{t('school.email', 'Email')}</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={!isEditing}
              className={isEditing ? 'editable' : ''}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="phone">{t('school.phone', 'Phone')}</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              disabled={!isEditing}
              className={isEditing ? 'editable' : ''}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="website">{t('school.website', 'Website')}</label>
            <input
              type="url"
              id="website"
              name="website"
              value={formData.website}
              onChange={handleChange}
              disabled={!isEditing}
              className={isEditing ? 'editable' : ''}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="foundedYear">{t('school.foundedYear', 'Founded Year')}</label>
            <input
              type="number"
              id="foundedYear"
              name="foundedYear"
              value={formData.foundedYear}
              onChange={handleChange}
              disabled={!isEditing}
              className={isEditing ? 'editable' : ''}
              min="1800"
              max={new Date().getFullYear()}
            />
          </div>
        </div>

        <div className="form-group full-width">
          <label htmlFor="address">{t('school.address', 'Address')}</label>
          <input
            type="text"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            disabled={!isEditing}
            className={isEditing ? 'editable' : ''}
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="description">{t('school.description', 'Description')}</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            disabled={!isEditing}
            className={isEditing ? 'editable' : ''}
            rows="4"
          ></textarea>
        </div>
      </form>
    </div>
  );
};

export default ProfileManagement;

