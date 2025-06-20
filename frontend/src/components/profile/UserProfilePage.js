import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { FaUser, FaEnvelope, FaPhone, FaGlobe, FaCalendarAlt } from 'react-icons/fa';
import { Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import './UserProfile.css';

/**
 * UserProfilePage - Generic user profile page component that can be used across different roles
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
const UserProfilePage = ({ role }) => {
  const { t } = useTranslation('profile');
  const { currentUser, updateUserProfile } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Fetch user profile data
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // API call to get user profile data
        const response = await axios.get(`/api/users/${currentUser.id}/profile`);
        setProfileData(response.data);
        
        // Initialize edit form with current values
        setEditFormData({
          firstName: response.data.firstName,
          lastName: response.data.lastName,
          email: response.data.email,
          phone: response.data.phone,
          bio: response.data.bio,
          location: response.data.location,
          website: response.data.website,
          language: response.data.language,
          timezone: response.data.timezone,
          profileVisibility: response.data.profileVisibility
        });
      } catch (err) {
        console.error('Error fetching profile data:', err);
        setError(t('errors.fetchFailed', 'Failed to load your profile data. Please try again later.'));
      } finally {
        setLoading(false);
      }
    };
    
    if (currentUser?.id) {
      fetchProfileData();
    }
  }, [currentUser, t]);
  
  // Handle form field changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle checkbox changes
  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: checked
    }));
  };
  
  // Handle profile save
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    
    try {
      setSaveLoading(true);
      setSaveError(null);
      setSaveSuccess(false);
      
      // API call to update user profile
      const response = await axios.put(`/api/users/${currentUser.id}/profile`, editFormData);
      
      // Update local state
      setProfileData(response.data);
      
      // Update auth context if needed
      if (updateUserProfile) {
        updateUserProfile({
          displayName: `${response.data.firstName} ${response.data.lastName}`,
          email: response.data.email,
          photoURL: response.data.profilePicture
        });
      }
      
      setSaveSuccess(true);
      setIsEditing(false);
      
      // Reset success message after a delay
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
      
    } catch (err) {
      console.error('Error saving profile:', err);
      setSaveError(t('errors.saveFailed', 'Failed to save your profile. Please try again.'));
    } finally {
      setSaveLoading(false);
    }
  };
  
  // Handle profile picture upload
  const handleProfilePictureUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Check file type and size
    const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    if (!validTypes.includes(file.type)) {
      setSaveError(t('errors.invalidFileType', 'Please upload a valid image file (JPEG, PNG, or GIF).'));
      return;
    }
    
    if (file.size > maxSize) {
      setSaveError(t('errors.fileTooLarge', 'Image file is too large. Maximum size is 5MB.'));
      return;
    }
    
    try {
      setSaveLoading(true);
      setSaveError(null);
      
      // Create form data for file upload
      const formData = new FormData();
      formData.append('profilePicture', file);
      
      // API call to upload profile picture
      const response = await axios.post(`/api/users/${currentUser.id}/profile-picture`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Update local state
      setProfileData(prev => ({
        ...prev,
        profilePicture: response.data.profilePicture
      }));
      
      // Update auth context if needed
      if (updateUserProfile) {
        updateUserProfile({
          photoURL: response.data.profilePicture
        });
      }
      
    } catch (err) {
      console.error('Error uploading profile picture:', err);
      setSaveError(t('errors.uploadFailed', 'Failed to upload profile picture. Please try again.'));
    } finally {
      setSaveLoading(false);
    }
  };
  
  // Cancel editing
  const handleCancelEdit = () => {
    // Reset form data to current profile values
    setEditFormData({
      firstName: profileData.firstName,
      lastName: profileData.lastName,
      email: profileData.email,
      phone: profileData.phone,
      bio: profileData.bio,
      location: profileData.location,
      website: profileData.website,
      language: profileData.language,
      timezone: profileData.timezone,
      profileVisibility: profileData.profileVisibility
    });
    
    setIsEditing(false);
    setSaveError(null);
  };
  
  // Render role-specific information
  const renderRoleSpecificInfo = () => {
    if (!profileData) return null;
    
    switch (role) {
      case 'student':
        return (
          <div className="role-specific-info">
            <h3>{t('student.heading', 'Student Information')}</h3>
            <div className="info-item">
              <span className="info-label">{t('student.enrolledCourses', 'Enrolled Courses')}:</span>
              <span className="info-value">{profileData.enrolledCourses || 0}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('student.completedCourses', 'Completed Courses')}:</span>
              <span className="info-value">{profileData.completedCourses || 0}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('student.certificates', 'Certificates')}:</span>
              <span className="info-value">{profileData.certificates || 0}</span>
            </div>
          </div>
        );
      case 'instructor':
        return (
          <div className="role-specific-info">
            <h3>{t('instructor.heading', 'Instructor Information')}</h3>
            <div className="info-item">
              <span className="info-label">{t('instructor.coursesCreated', 'Courses Created')}:</span>
              <span className="info-value">{profileData.coursesCreated || 0}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('instructor.totalStudents', 'Total Students')}:</span>
              <span className="info-value">{profileData.totalStudents || 0}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('instructor.averageRating', 'Average Rating')}:</span>
              <span className="info-value">{profileData.averageRating || 'N/A'}</span>
            </div>
          </div>
        );
      case 'school':
        return (
          <div className="role-specific-info">
            <h3>{t('school.heading', 'School Information')}</h3>
            <div className="info-item">
              <span className="info-label">{t('school.totalCourses', 'Total Courses')}:</span>
              <span className="info-value">{profileData.totalCourses || 0}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('school.totalInstructors', 'Total Instructors')}:</span>
              <span className="info-value">{profileData.totalInstructors || 0}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('school.totalStudents', 'Total Students')}:</span>
              <span className="info-value">{profileData.totalStudents || 0}</span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };
  
  if (loading) {
    return (
      <div className="profile-loading">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">{t('common.loading', 'Loading...')}</span>
        </Spinner>
        <p>{t('common.loadingProfile', 'Loading your profile...')}</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>{t('common.error', 'Error')}</Alert.Heading>
        <p>{error}</p>
      </Alert>
    );
  }
  
  if (!profileData) {
    return (
      <Alert variant="warning">
        <Alert.Heading>{t('common.noProfile', 'No Profile Found')}</Alert.Heading>
        <p>{t('common.noProfileMessage', 'We could not find your profile information. Please try again later.')}</p>
      </Alert>
    );
  }
  
  return (
    <div className="user-profile-container">
      <div className="profile-header">
        <div className="profile-picture-container">
          <img 
            src={profileData.profilePicture || '/default-avatar.png'} 
            alt={t('common.profilePicture', 'Profile Picture')} 
            className="profile-picture"
          />
          {isEditing && (
            <div className="profile-picture-upload">
              <label htmlFor="profile-picture-input" className="upload-button">
                {t('actions.changePicture', 'Change Picture')}
              </label>
              <input 
                type="file" 
                id="profile-picture-input" 
                accept="image/*" 
                onChange={handleProfilePictureUpload}
                className="hidden-input"
              />
            </div>
          )}
        </div>
        
        <div className="profile-title">
          <h1>{profileData.firstName} {profileData.lastName}</h1>
          <p className="user-role">{role.charAt(0).toUpperCase() + role.slice(1)}</p>
        </div>
        
        {!isEditing ? (
          <button 
            className="edit-profile-button"
            onClick={() => setIsEditing(true)}
          >
            {t('actions.editProfile', 'Edit Profile')}
          </button>
        ) : (
          <div className="edit-actions">
            <button 
              className="cancel-button"
              onClick={handleCancelEdit}
              disabled={saveLoading}
            >
              {t('actions.cancel', 'Cancel')}
            </button>
            <button 
              className="save-button"
              onClick={handleSaveProfile}
              disabled={saveLoading}
            >
              {saveLoading ? t('actions.saving', 'Saving...') : t('actions.saveChanges', 'Save Changes')}
            </button>
          </div>
        )}
      </div>
      
      {saveSuccess && (
        <Alert variant="success" className="save-success">
          {t('success.profileSaved', 'Your profile has been updated successfully!')}
        </Alert>
      )}
      
      {saveError && (
        <Alert variant="danger" className="save-error">
          {saveError}
        </Alert>
      )}
      
      <div className="profile-content">
        <div className="profile-section">
          <h2>{t('sections.personalInfo', 'Personal Information')}</h2>
          
          {isEditing ? (
            <form className="edit-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="firstName">{t('fields.firstName', 'First Name')}</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={editFormData.firstName || ''}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="lastName">{t('fields.lastName', 'Last Name')}</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={editFormData.lastName || ''}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="email">{t('fields.email', 'Email')}</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={editFormData.email || ''}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="phone">{t('fields.phone', 'Phone')}</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={editFormData.phone || ''}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="bio">{t('fields.bio', 'Bio')}</label>
                <textarea
                  id="bio"
                  name="bio"
                  value={editFormData.bio || ''}
                  onChange={handleInputChange}
                  rows={4}
                />
              </div>
            </form>
          ) : (
            <div className="info-display">
              <div className="info-item">
                <FaUser className="info-icon" />
                <div className="info-content">
                  <span className="info-label">{t('fields.name', 'Name')}</span>
                  <span className="info-value">{profileData.firstName} {profileData.lastName}</span>
                </div>
              </div>
              
              <div className="info-item">
                <FaEnvelope className="info-icon" />
                <div className="info-content">
                  <span className="info-label">{t('fields.email', 'Email')}</span>
                  <span className="info-value">{profileData.email}</span>
                </div>
              </div>
              
              {profileData.phone && (
                <div className="info-item">
                  <FaPhone className="info-icon" />
                  <div className="info-content">
                    <span className="info-label">{t('fields.phone', 'Phone')}</span>
                    <span className="info-value">{profileData.phone}</span>
                  </div>
                </div>
              )}
              
              {profileData.bio && (
                <div className="info-item bio-item">
                  <div className="info-content full-width">
                    <span className="info-label">{t('fields.bio', 'Bio')}</span>
                    <p className="info-value bio-text">{profileData.bio}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="profile-section">
          <h2>{t('sections.additionalInfo', 'Additional Information')}</h2>
          
          {isEditing ? (
            <form className="edit-form">
              <div className="form-group">
                <label htmlFor="location">{t('fields.location', 'Location')}</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={editFormData.location || ''}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="website">{t('fields.website', 'Website')}</label>
                <input
                  type="url"
                  id="website"
                  name="website"
                  value={editFormData.website || ''}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="language">{t('fields.language', 'Language')}</label>
                  <select
                    id="language"
                    name="language"
                    value={editFormData.language || 'en'}
                    onChange={handleInputChange}
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                    <option value="ar">Arabic</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="timezone">{t('fields.timezone', 'Timezone')}</label>
                  <select
                    id="timezone"
                    name="timezone"
                    value={editFormData.timezone || 'UTC'}
                    onChange={handleInputChange}
                  >
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">Eastern Time (ET)</option>
                    <option value="America/Chicago">Central Time (CT)</option>
                    <option value="America/Denver">Mountain Time (MT)</option>
                    <option value="America/Los_Angeles">Pacific Time (PT)</option>
                    <option value="Europe/London">London (GMT)</option>
                    <option value="Europe/Paris">Central European Time (CET)</option>
                  </select>
                </div>
              </div>
              
              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="profileVisibility"
                  name="profileVisibility"
                  checked={editFormData.profileVisibility || false}
                  onChange={handleCheckboxChange}
                />
                <label htmlFor="profileVisibility">
                  {t('fields.publicProfile', 'Make my profile public')}
                </label>
              </div>
            </form>
          ) : (
            <div className="info-display">
              {profileData.location && (
                <div className="info-item">
                  <FaGlobe className="info-icon" />
                  <div className="info-content">
                    <span className="info-label">{t('fields.location', 'Location')}</span>
                    <span className="info-value">{profileData.location}</span>
                  </div>
                </div>
              )}
              
              {profileData.website && (
                <div className="info-item">
                  <FaGlobe className="info-icon" />
                  <div className="info-content">
                    <span className="info-label">{t('fields.website', 'Website')}</span>
                    <a href={profileData.website} target="_blank" rel="noopener noreferrer" className="info-value link">
                      {profileData.website}
                    </a>
                  </div>
                </div>
              )}
              
              <div className="info-item">
                <FaGlobe className="info-icon" />
                <div className="info-content">
                  <span className="info-label">{t('fields.language', 'Language')}</span>
                  <span className="info-value">
                    {profileData.language === 'en' ? 'English' :
                     profileData.language === 'es' ? 'Spanish' :
                     profileData.language === 'fr' ? 'French' :
                     profileData.language === 'de' ? 'German' :
                     profileData.language === 'ar' ? 'Arabic' : 'English'}
                  </span>
                </div>
              </div>
              
              <div className="info-item">
                <FaCalendarAlt className="info-icon" />
                <div className="info-content">
                  <span className="info-label">{t('fields.memberSince', 'Member Since')}</span>
                  <span className="info-value">
                    {new Date(profileData.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {renderRoleSpecificInfo()}
      </div>
    </div>
  );
};

export default UserProfilePage;
