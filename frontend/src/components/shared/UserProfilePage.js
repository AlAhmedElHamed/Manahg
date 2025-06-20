import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUser, FaEdit, FaSave, FaTimes, FaCamera, FaEye, FaEyeSlash, FaPhone, FaEnvelope, FaMapMarkerAlt, FaCalendarAlt, FaGraduationCap, FaBriefcase, FaLinkedin, FaTwitter, FaGithub, FaGlobe } from 'react-icons/fa';
import './UserProfilePage.css';

const UserProfilePage = ({ userId }) => {
  const { t } = useTranslation('profile');
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [showPrivateInfo, setShowPrivateInfo] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchUserProfile();
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      // Mock API call - replace with actual API
      const mockProfile = {
        id: userId || 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '+1 (555) 123-4567',
        avatar: '/api/placeholder/150/150',
        bio: 'Passionate educator and lifelong learner with over 10 years of experience in online education.',
        location: 'San Francisco, CA',
        dateOfBirth: '1985-06-15',
        joinDate: '2023-01-15',
        timezone: 'America/Los_Angeles',
        language: 'en',
        role: 'instructor',
        status: 'active',
        verified: true,
        // Professional Information
        title: 'Senior Software Engineer',
        company: 'Tech Solutions Inc.',
        experience: '10+ years',
        education: 'Master of Computer Science',
        skills: ['JavaScript', 'React', 'Node.js', 'Python', 'Machine Learning'],
        certifications: ['AWS Certified', 'Google Cloud Professional', 'Scrum Master'],
        // Social Links
        socialLinks: {
          linkedin: 'https://linkedin.com/in/johndoe',
          twitter: 'https://twitter.com/johndoe',
          github: 'https://github.com/johndoe',
          website: 'https://johndoe.dev'
        },
        // Privacy Settings
        privacy: {
          showEmail: false,
          showPhone: false,
          showLocation: true,
          showBirthDate: false,
          profileVisibility: 'public'
        },
        // Statistics
        stats: {
          coursesCreated: 15,
          studentsEnrolled: 1250,
          totalRating: 4.8,
          reviewsCount: 324,
          completionRate: 92
        }
      };
      
      setProfile(mockProfile);
      setEditForm(mockProfile);
    } catch (err) {
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditForm({ ...profile });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm({ ...profile });
    setImagePreview(null);
    setProfileImage(null);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Mock API call - replace with actual API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setProfile({ ...editForm });
      setIsEditing(false);
      setImagePreview(null);
      setProfileImage(null);
    } catch (err) {
      setError('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setEditForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNestedInputChange = (parent, field, value) => {
    setEditForm(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSkillAdd = (skill) => {
    if (skill && !editForm.skills.includes(skill)) {
      setEditForm(prev => ({
        ...prev,
        skills: [...prev.skills, skill]
      }));
    }
  };

  const handleSkillRemove = (skillToRemove) => {
    setEditForm(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: '#dc3545',
      instructor: '#28a745',
      student: '#007bff',
      affiliate: '#ffc107'
    };
    return colors[role] || '#6c757d';
  };

  const getStatusColor = (status) => {
    const colors = {
      active: '#28a745',
      inactive: '#6c757d',
      suspended: '#dc3545',
      pending: '#ffc107'
    };
    return colors[status] || '#6c757d';
  };

  if (loading) {
    return (
      <div className="user-profile-page">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>{t('profile.loading', 'Loading profile...')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-profile-page">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchUserProfile} className="retry-btn">
            {t('common.retry', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-profile-page">
      <div className="profile-header">
        <div className="profile-banner">
          <div className="profile-avatar-section">
            <div className="avatar-container">
              <img 
                src={imagePreview || profile.avatar} 
                alt={`${profile.firstName} ${profile.lastName}`}
                className="profile-avatar"
              />
              {isEditing && (
                <div className="avatar-overlay">
                  <label htmlFor="avatar-upload" className="avatar-upload-btn">
                    <FaCamera />
                  </label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                </div>
              )}
            </div>
            
            <div className="profile-basic-info">
              <div className="name-section">
                {isEditing ? (
                  <div className="name-edit">
                    <input
                      type="text"
                      value={editForm.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      placeholder="First Name"
                      className="name-input"
                    />
                    <input
                      type="text"
                      value={editForm.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      placeholder="Last Name"
                      className="name-input"
                    />
                  </div>
                ) : (
                  <h1 className="profile-name">
                    {profile.firstName} {profile.lastName}
                    {profile.verified && <span className="verified-badge">✓</span>}
                  </h1>
                )}
              </div>
              
              <div className="profile-meta">
                <span 
                  className="role-badge" 
                  style={{ backgroundColor: getRoleColor(profile.role) }}
                >
                  {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
                </span>
                <span 
                  className="status-badge" 
                  style={{ backgroundColor: getStatusColor(profile.status) }}
                >
                  {profile.status.charAt(0).toUpperCase() + profile.status.slice(1)}
                </span>
              </div>
              
              <div className="profile-stats">
                <div className="stat-item">
                  <span className="stat-value">{profile.stats.coursesCreated}</span>
                  <span className="stat-label">{t('profile.coursesCreated', 'Courses Created')}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{profile.stats.studentsEnrolled}</span>
                  <span className="stat-label">{t('profile.studentsEnrolled', 'Students Enrolled')}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{profile.stats.totalRating}</span>
                  <span className="stat-label">{t('profile.rating', 'Rating')}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="profile-actions">
            {isEditing ? (
              <div className="edit-actions">
                <button 
                  onClick={handleSave} 
                  disabled={saving}
                  className="save-btn"
                >
                  <FaSave /> {saving ? t('common.saving', 'Saving...') : t('common.save', 'Save')}
                </button>
                <button onClick={handleCancel} className="cancel-btn">
                  <FaTimes /> {t('common.cancel', 'Cancel')}
                </button>
              </div>
            ) : (
              <button onClick={handleEdit} className="edit-btn">
                <FaEdit /> {t('common.edit', 'Edit Profile')}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-tabs">
          <button 
            className={`tab-btn ${activeTab === 'personal' ? 'active' : ''}`}
            onClick={() => setActiveTab('personal')}
          >
            <FaUser /> {t('profile.personal', 'Personal')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'professional' ? 'active' : ''}`}
            onClick={() => setActiveTab('professional')}
          >
            <FaBriefcase /> {t('profile.professional', 'Professional')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'privacy' ? 'active' : ''}`}
            onClick={() => setActiveTab('privacy')}
          >
            <FaEye /> {t('profile.privacy', 'Privacy')}
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'personal' && (
            <div className="personal-info">
              <div className="info-section">
                <h3>{t('profile.contactInformation', 'Contact Information')}</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label><FaEnvelope /> {t('profile.email', 'Email')}</label>
                    {isEditing ? (
                      <input
                        type="email"
                        value={editForm.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <span className={!profile.privacy.showEmail ? 'private-info' : ''}>
                        {profile.privacy.showEmail || showPrivateInfo ? profile.email : '••••••••@••••••.com'}
                      </span>
                    )}
                  </div>
                  
                  <div className="info-item">
                    <label><FaPhone /> {t('profile.phone', 'Phone')}</label>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={editForm.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <span className={!profile.privacy.showPhone ? 'private-info' : ''}>
                        {profile.privacy.showPhone || showPrivateInfo ? profile.phone : '+• (•••) •••-••••'}
                      </span>
                    )}
                  </div>
                  
                  <div className="info-item">
                    <label><FaMapMarkerAlt /> {t('profile.location', 'Location')}</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <span>{profile.location}</span>
                    )}
                  </div>
                  
                  <div className="info-item">
                    <label><FaCalendarAlt /> {t('profile.dateOfBirth', 'Date of Birth')}</label>
                    {isEditing ? (
                      <input
                        type="date"
                        value={editForm.dateOfBirth}
                        onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <span className={!profile.privacy.showBirthDate ? 'private-info' : ''}>
                        {profile.privacy.showBirthDate || showPrivateInfo ? formatDate(profile.dateOfBirth) : '••/••/••••'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="info-section">
                <h3>{t('profile.biography', 'Biography')}</h3>
                {isEditing ? (
                  <textarea
                    value={editForm.bio}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    className="bio-textarea"
                    rows={4}
                    placeholder="Tell us about yourself..."
                  />
                ) : (
                  <p className="bio-text">{profile.bio}</p>
                )}
              </div>
              
              <div className="info-section">
                <h3>{t('profile.accountInformation', 'Account Information')}</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>{t('profile.memberSince', 'Member Since')}</label>
                    <span>{formatDate(profile.joinDate)}</span>
                  </div>
                  <div className="info-item">
                    <label>{t('profile.timezone', 'Timezone')}</label>
                    {isEditing ? (
                      <select
                        value={editForm.timezone}
                        onChange={(e) => handleInputChange('timezone', e.target.value)}
                        className="info-select"
                      >
                        <option value="America/Los_Angeles">Pacific Time</option>
                        <option value="America/Denver">Mountain Time</option>
                        <option value="America/Chicago">Central Time</option>
                        <option value="America/New_York">Eastern Time</option>
                      </select>
                    ) : (
                      <span>{profile.timezone}</span>
                    )}
                  </div>
                  <div className="info-item">
                    <label>{t('profile.language', 'Language')}</label>
                    {isEditing ? (
                      <select
                        value={editForm.language}
                        onChange={(e) => handleInputChange('language', e.target.value)}
                        className="info-select"
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                      </select>
                    ) : (
                      <span>{profile.language}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'professional' && (
            <div className="professional-info">
              <div className="info-section">
                <h3>{t('profile.professionalInformation', 'Professional Information')}</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label><FaBriefcase /> {t('profile.title', 'Job Title')}</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.title}
                        onChange={(e) => handleInputChange('title', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <span>{profile.title}</span>
                    )}
                  </div>
                  
                  <div className="info-item">
                    <label>{t('profile.company', 'Company')}</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.company}
                        onChange={(e) => handleInputChange('company', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <span>{profile.company}</span>
                    )}
                  </div>
                  
                  <div className="info-item">
                    <label>{t('profile.experience', 'Experience')}</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.experience}
                        onChange={(e) => handleInputChange('experience', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <span>{profile.experience}</span>
                    )}
                  </div>
                  
                  <div className="info-item">
                    <label><FaGraduationCap /> {t('profile.education', 'Education')}</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.education}
                        onChange={(e) => handleInputChange('education', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <span>{profile.education}</span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="info-section">
                <h3>{t('profile.skills', 'Skills')}</h3>
                <div className="skills-container">
                  {(isEditing ? editForm.skills : profile.skills).map((skill, index) => (
                    <span key={index} className="skill-tag">
                      {skill}
                      {isEditing && (
                        <button 
                          onClick={() => handleSkillRemove(skill)}
                          className="skill-remove"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                  {isEditing && (
                    <input
                      type="text"
                      placeholder="Add skill..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleSkillAdd(e.target.value);
                          e.target.value = '';
                        }
                      }}
                      className="skill-input"
                    />
                  )}
                </div>
              </div>
              
              <div className="info-section">
                <h3>{t('profile.certifications', 'Certifications')}</h3>
                <div className="certifications-list">
                  {profile.certifications.map((cert, index) => (
                    <div key={index} className="certification-item">
                      <span className="cert-name">{cert}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="info-section">
                <h3>{t('profile.socialLinks', 'Social Links')}</h3>
                <div className="social-links">
                  <div className="social-item">
                    <label><FaLinkedin /> LinkedIn</label>
                    {isEditing ? (
                      <input
                        type="url"
                        value={editForm.socialLinks.linkedin}
                        onChange={(e) => handleNestedInputChange('socialLinks', 'linkedin', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer">
                        {profile.socialLinks.linkedin}
                      </a>
                    )}
                  </div>
                  
                  <div className="social-item">
                    <label><FaTwitter /> Twitter</label>
                    {isEditing ? (
                      <input
                        type="url"
                        value={editForm.socialLinks.twitter}
                        onChange={(e) => handleNestedInputChange('socialLinks', 'twitter', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <a href={profile.socialLinks.twitter} target="_blank" rel="noopener noreferrer">
                        {profile.socialLinks.twitter}
                      </a>
                    )}
                  </div>
                  
                  <div className="social-item">
                    <label><FaGithub /> GitHub</label>
                    {isEditing ? (
                      <input
                        type="url"
                        value={editForm.socialLinks.github}
                        onChange={(e) => handleNestedInputChange('socialLinks', 'github', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer">
                        {profile.socialLinks.github}
                      </a>
                    )}
                  </div>
                  
                  <div className="social-item">
                    <label><FaGlobe /> Website</label>
                    {isEditing ? (
                      <input
                        type="url"
                        value={editForm.socialLinks.website}
                        onChange={(e) => handleNestedInputChange('socialLinks', 'website', e.target.value)}
                        className="info-input"
                      />
                    ) : (
                      <a href={profile.socialLinks.website} target="_blank" rel="noopener noreferrer">
                        {profile.socialLinks.website}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'privacy' && (
            <div className="privacy-settings">
              <div className="info-section">
                <h3>{t('profile.privacySettings', 'Privacy Settings')}</h3>
                <div className="privacy-controls">
                  <div className="privacy-item">
                    <label>{t('profile.showEmail', 'Show Email Address')}</label>
                    {isEditing ? (
                      <input
                        type="checkbox"
                        checked={editForm.privacy.showEmail}
                        onChange={(e) => handleNestedInputChange('privacy', 'showEmail', e.target.checked)}
                      />
                    ) : (
                      <span className={profile.privacy.showEmail ? 'privacy-public' : 'privacy-private'}>
                        {profile.privacy.showEmail ? 'Public' : 'Private'}
                      </span>
                    )}
                  </div>
                  
                  <div className="privacy-item">
                    <label>{t('profile.showPhone', 'Show Phone Number')}</label>
                    {isEditing ? (
                      <input
                        type="checkbox"
                        checked={editForm.privacy.showPhone}
                        onChange={(e) => handleNestedInputChange('privacy', 'showPhone', e.target.checked)}
                      />
                    ) : (
                      <span className={profile.privacy.showPhone ? 'privacy-public' : 'privacy-private'}>
                        {profile.privacy.showPhone ? 'Public' : 'Private'}
                      </span>
                    )}
                  </div>
                  
                  <div className="privacy-item">
                    <label>{t('profile.showLocation', 'Show Location')}</label>
                    {isEditing ? (
                      <input
                        type="checkbox"
                        checked={editForm.privacy.showLocation}
                        onChange={(e) => handleNestedInputChange('privacy', 'showLocation', e.target.checked)}
                      />
                    ) : (
                      <span className={profile.privacy.showLocation ? 'privacy-public' : 'privacy-private'}>
                        {profile.privacy.showLocation ? 'Public' : 'Private'}
                      </span>
                    )}
                  </div>
                  
                  <div className="privacy-item">
                    <label>{t('profile.showBirthDate', 'Show Birth Date')}</label>
                    {isEditing ? (
                      <input
                        type="checkbox"
                        checked={editForm.privacy.showBirthDate}
                        onChange={(e) => handleNestedInputChange('privacy', 'showBirthDate', e.target.checked)}
                      />
                    ) : (
                      <span className={profile.privacy.showBirthDate ? 'privacy-public' : 'privacy-private'}>
                        {profile.privacy.showBirthDate ? 'Public' : 'Private'}
                      </span>
                    )}
                  </div>
                  
                  <div className="privacy-item">
                    <label>{t('profile.profileVisibility', 'Profile Visibility')}</label>
                    {isEditing ? (
                      <select
                        value={editForm.privacy.profileVisibility}
                        onChange={(e) => handleNestedInputChange('privacy', 'profileVisibility', e.target.value)}
                        className="info-select"
                      >
                        <option value="public">Public</option>
                        <option value="private">Private</option>
                        <option value="friends">Friends Only</option>
                      </select>
                    ) : (
                      <span className={`privacy-${profile.privacy.profileVisibility}`}>
                        {profile.privacy.profileVisibility.charAt(0).toUpperCase() + profile.privacy.profileVisibility.slice(1)}
                      </span>
                    )}
                  </div>
                </div>
                
                {!isEditing && (
                  <div className="privacy-toggle">
                    <button 
                      onClick={() => setShowPrivateInfo(!showPrivateInfo)}
                      className="toggle-private-btn"
                    >
                      {showPrivateInfo ? <FaEyeSlash /> : <FaEye />}
                      {showPrivateInfo ? t('profile.hidePrivateInfo', 'Hide Private Info') : t('profile.showPrivateInfo', 'Show Private Info')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfilePage;