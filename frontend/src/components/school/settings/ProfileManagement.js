import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUpload, FaEdit, FaSave, FaTimes } from 'react-icons/fa';

const ProfileManagement = ({ data }) => {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: data.name,
    type: data.type,
    address: data.address,
    phone: data.phone,
    email: data.email,
    website: data.website,
    description: data.description,
    foundedYear: data.foundedYear,
    logo: data.logo,
    coverImage: data.coverImage
  });
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real application, this would be an API call to update the profile
    console.log('Updated profile data:', formData);
    
    // Show success message
    setSuccessMessage(t('school.profileUpdateSuccess', 'Profile updated successfully!'));
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
    
    setIsEditing(false);
  };

  const handleCancel = () => {
    // Reset form data to original values
    setFormData({
      name: data.name,
      type: data.type,
      address: data.address,
      phone: data.phone,
      email: data.email,
      website: data.website,
      description: data.description,
      foundedYear: data.foundedYear,
      logo: data.logo,
      coverImage: data.coverImage
    });
    setIsEditing(false);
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

  return (
    <div className="profile-management">
      <div className="settings-header">
        <h2>{t('school.profileManagement', 'Profile Management')}</h2>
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
