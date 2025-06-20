import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { FaUser, FaEnvelope, FaPhone, FaGlobe, FaCalendarAlt } from 'react-icons/fa';
import { Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import './UserProfile.css';

/**
 * UserProfile - Generic user profile component that can be used across different roles
 * 
 * Features:
 * - Display user information
 * - Edit profile functionality
 * - Profile picture upload
 * - Role-specific information
 * 
 * @param {Object} props Component props
 * @param {string} props.role The user's role
 */
const UserProfile = ({ role }) => {
  const { t } = useTranslation('courses');
  const { currentUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    language: '',
    joinDate: '',
    bio: '',
    profilePicture: ''
  });

  // Load user data from API
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!currentUser || !currentUser.id) {
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get(`/api/users/${currentUser.id}/profile`);
        
        setProfileData({
          name: response.data.name || '',
          email: response.data.email || '',
          phone: response.data.phone || '',
          language: response.data.language || 'English',
          joinDate: response.data.joinDate || '',
          bio: response.data.bio || '',
          profilePicture: response.data.profilePicture || ''
        });
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching user profile:', err);
        setError(t('profile.fetchError'));
        setLoading(false);
      }
    };
    
    fetchUserProfile();
  }, [currentUser, t]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData({
      ...profileData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const handleSaveProfile = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Send updated profile data to API
        await axios.put(`/api/users/${currentUser.id}/profile`, profileData);
        
        setIsEditing(false);
        setLoading(false);
      } catch (err) {
        console.error('Error updating profile:', err);
        setError(t('profile.updateError'));
        setLoading(false);
      }
    };
    handleSaveProfile();
  };

  const handleCancel = async () => {
    try {
      // Reset form data to original values from API
      setLoading(true);
      const response = await axios.get(`/api/users/${currentUser.id}/profile`);
      
      setProfileData({
        name: response.data.name || '',
        email: response.data.email || '',
        phone: response.data.phone || '',
        language: response.data.language || 'English',
        joinDate: response.data.joinDate || '',
        bio: response.data.bio || '',
        profilePicture: response.data.profilePicture || ''
      });
      
      setLoading(false);
    } catch (err) {
      console.error('Error resetting profile data:', err);
      setError(t('profile.resetError'));
      setLoading(false);
    }
    
    setIsEditing(false);
  };

  return (
    <div className="user-profile-container">
      {/* Show error message if there's an error */}
      {error && (
        <Alert variant="danger" className="my-3">
          <p>{error}</p>
          <div className="d-flex justify-content-end">
            <button 
              onClick={() => window.location.reload()} 
              className="btn btn-outline-danger btn-sm"
            >
              {t('common.retry')}
            </button>
          </div>
        </Alert>
      )}
      
      {/* Show loading spinner when loading */}
      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">{t('common.loading')}</span>
          </Spinner>
          <p className="mt-2">{t('profile.loading')}</p>
        </div>
      ) : (
        <>
          <div className="user-profile-header">
            <h1>{t('profile.title')}</h1>
            <p>{t('profile.subtitle')}</p>
      </div>

      <div className="user-profile-content">
        <div className="user-profile-sidebar">
          <div className="user-profile-picture">
            {profileData.profilePicture ? (
              <img src={profileData.profilePicture} alt={t('profile.profilePicture')} />
            ) : (
              <div className="user-profile-picture-placeholder">
                <FaUser size={48} />
              </div>
            )}
            {isEditing && (
              <div className="user-profile-picture-upload">
                <button className="secondary-button">{t('profile.uploadPicture')}</button>
              </div>
            )}
          </div>
          <div className="user-profile-role">
            <span className="user-role-badge">{role}</span>
          </div>
        </div>

        <div className="user-profile-details">
          {!isEditing ? (
            <>
              <div className="profile-detail-item">
                <FaUser className="profile-detail-icon" />
                <div className="profile-detail-content">
                  <label>{t('profile.name')}</label>
                  <p>{profileData.name}</p>
                </div>
              </div>
              <div className="profile-detail-item">
                <FaEnvelope className="profile-detail-icon" />
                <div className="profile-detail-content">
                  <label>{t('profile.email')}</label>
                  <p>{profileData.email}</p>
                </div>
              </div>
              <div className="profile-detail-item">
                <FaPhone className="profile-detail-icon" />
                <div className="profile-detail-content">
                  <label>{t('profile.phone')}</label>
                  <p>{profileData.phone}</p>
                </div>
              </div>
              <div className="profile-detail-item">
                <FaGlobe className="profile-detail-icon" />
                <div className="profile-detail-content">
                  <label>{t('profile.language')}</label>
                  <p>{profileData.language}</p>
                </div>
              </div>
              <div className="profile-detail-item">
                <FaCalendarAlt className="profile-detail-icon" />
                <div className="profile-detail-content">
                  <label>{t('profile.joinDate')}</label>
                  <p>{profileData.joinDate}</p>
                </div>
              </div>
              <div className="profile-detail-item profile-bio">
                <div className="profile-detail-content">
                  <label>{t('profile.bio')}</label>
                  <p>{profileData.bio}</p>
                </div>
              </div>
              <div className="profile-actions">
                <button 
                  className="primary-button" 
                  onClick={() => setIsEditing(true)}
                >
                  {t('profile.editProfile')}
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="profile-edit-form">
              <div className="form-group">
                <label htmlFor="name">{t('profile.name')}</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={profileData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">{t('profile.email')}</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">{t('profile.phone')}</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={profileData.phone}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label htmlFor="language">{t('profile.language')}</label>
                <select
                  id="language"
                  name="language"
                  value={profileData.language}
                  onChange={handleInputChange}
                >
                  <option value="English">{t('common.english')}</option>
                  <option value="Arabic">{t('common.arabic')}</option>
                  <option value="French">{t('common.french')}</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="bio">{t('profile.bio')}</label>
                <textarea
                  id="bio"
                  name="bio"
                  value={profileData.bio}
                  onChange={handleInputChange}
                  rows={4}
                />
              </div>
              <div className="profile-edit-actions">
                <button type="button" className="secondary-button" onClick={handleCancel}>
                  {t('common.cancel')}
                </button>
                <button type="submit" className="primary-button">
                  {t('common.save')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
};

export default UserProfile;

