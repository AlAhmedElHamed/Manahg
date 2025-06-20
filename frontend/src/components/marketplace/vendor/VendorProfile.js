import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import axios from 'axios';
import {
  FaUser,
  FaBuilding,
  FaEnvelope,
  FaPhone,
  FaGlobe,
  FaMapMarkerAlt,
  FaEdit,
  FaSave,
  FaTimes,
  FaUpload,
  FaImage,
  FaCheck,
  FaExclamationTriangle,
  FaStore,
  FaTag,
  FaFileAlt
} from 'react-icons/fa';
import './VendorProfile.css';

const VendorProfile = () => {
  const { currentUser: user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    businessName: '',
    displayName: '',
    description: '',
    email: '',
    phone: '',
    website: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    logo: '',
    banner: '',
    categories: [],
    tags: [],
    socialMedia: {
      facebook: '',
      twitter: '',
      instagram: '',
      linkedin: ''
    },
    businessInfo: {
      founded: '',
      employees: '',
      businessType: '',
      taxId: ''
    },
    settings: {
      publicProfile: true,
      showContact: true,
      allowMessages: true
    }
  });
  const [originalProfile, setOriginalProfile] = useState({});

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get('/api/marketplace/vendor/profile', {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      });
      
      setProfile(response.data);
      setOriginalProfile(response.data);
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('Failed to load profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setProfile(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setProfile(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleArrayChange = (field, value) => {
    setProfile(prev => ({
      ...prev,
      [field]: value.split(',').map(item => item.trim()).filter(item => item)
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      
      const response = await axios.put('/api/marketplace/vendor/profile', profile, {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      });
      
      setProfile(response.data);
      setOriginalProfile(response.data);
      setEditing(false);
      setSuccess('Profile updated successfully!');
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error saving profile:', err);
      setError(err.response?.data?.message || 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setEditing(false);
    setError('');
    setSuccess('');
  };

  const handleFileUpload = async (file, type) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);
      
      const response = await axios.post('/api/marketplace/vendor/upload', formData, {
        headers: {
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setProfile(prev => ({
        ...prev,
        [type]: response.data.url
      }));
    } catch (err) {
      console.error('Error uploading file:', err);
      setError('Failed to upload file. Please try again.');
    }
  };

  const businessTypes = [
    'Individual',
    'Sole Proprietorship',
    'Partnership',
    'LLC',
    'Corporation',
    'Non-Profit',
    'Other'
  ];

  const employeeRanges = [
    '1',
    '2-10',
    '11-50',
    '51-200',
    '201-500',
    '500+'
  ];

  if (loading) {
    return (
      <div className="vendor-profile">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="vendor-profile">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="mb-1">
            <FaUser className="me-2" />
            Vendor Profile
          </h4>
          <p className="text-muted mb-0">Manage your marketplace profile and business information</p>
        </div>
        <div className="d-flex gap-2">
          {editing ? (
            <>
              <button 
                className="btn btn-outline-secondary" 
                onClick={handleCancel}
                disabled={saving}
              >
                <FaTimes className="me-1" />
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <div className="spinner-border spinner-border-sm me-1" role="status">
                      <span className="visually-hidden">Saving...</span>
                    </div>
                    Saving...
                  </>
                ) : (
                  <>
                    <FaSave className="me-1" />
                    Save Changes
                  </>
                )}
              </button>
            </>
          ) : (
            <button 
              className="btn btn-primary" 
              onClick={() => setEditing(true)}
            >
              <FaEdit className="me-1" />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="alert alert-danger" role="alert">
          <FaExclamationTriangle className="me-2" />
          {error}
        </div>
      )}
      
      {success && (
        <div className="alert alert-success" role="alert">
          <FaCheck className="me-2" />
          {success}
        </div>
      )}

      <div className="row g-4">
        {/* Basic Information */}
        <div className="col-lg-8">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <FaStore className="me-2" />
                Business Information
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Business Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="businessName"
                    value={profile.businessName}
                    onChange={handleInputChange}
                    disabled={!editing}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Display Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="displayName"
                    value={profile.displayName}
                    onChange={handleInputChange}
                    disabled={!editing}
                    required
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    name="description"
                    value={profile.description}
                    onChange={handleInputChange}
                    disabled={!editing}
                    rows="4"
                    placeholder="Tell customers about your business..."
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Business Type</label>
                  <select
                    className="form-select"
                    name="businessInfo.businessType"
                    value={profile.businessInfo.businessType}
                    onChange={handleInputChange}
                    disabled={!editing}
                  >
                    <option value="">Select business type</option>
                    {businessTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Founded Year</label>
                  <input
                    type="number"
                    className="form-control"
                    name="businessInfo.founded"
                    value={profile.businessInfo.founded}
                    onChange={handleInputChange}
                    disabled={!editing}
                    min="1900"
                    max={new Date().getFullYear()}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Number of Employees</label>
                  <select
                    className="form-select"
                    name="businessInfo.employees"
                    value={profile.businessInfo.employees}
                    onChange={handleInputChange}
                    disabled={!editing}
                  >
                    <option value="">Select range</option>
                    {employeeRanges.map(range => (
                      <option key={range} value={range}>{range}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Tax ID (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    name="businessInfo.taxId"
                    value={profile.businessInfo.taxId}
                    onChange={handleInputChange}
                    disabled={!editing}
                    placeholder="XX-XXXXXXX"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <FaEnvelope className="me-2" />
                Contact Information
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={profile.email}
                    onChange={handleInputChange}
                    disabled={!editing}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-control"
                    name="phone"
                    value={profile.phone}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Website</label>
                  <input
                    type="url"
                    className="form-control"
                    name="website"
                    value={profile.website}
                    onChange={handleInputChange}
                    disabled={!editing}
                    placeholder="https://"
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Street Address</label>
                  <input
                    type="text"
                    className="form-control"
                    name="address.street"
                    value={profile.address.street}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="form-control"
                    name="address.city"
                    value={profile.address.city}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">State/Province</label>
                  <input
                    type="text"
                    className="form-control"
                    name="address.state"
                    value={profile.address.state}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">ZIP/Postal Code</label>
                  <input
                    type="text"
                    className="form-control"
                    name="address.zipCode"
                    value={profile.address.zipCode}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    className="form-control"
                    name="address.country"
                    value={profile.address.country}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Categories and Tags */}
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <FaTag className="me-2" />
                Categories & Tags
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label">Categories</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profile.categories.join(', ')}
                    onChange={(e) => handleArrayChange('categories', e.target.value)}
                    disabled={!editing}
                    placeholder="e.g., Education, Technology, Business"
                  />
                  <div className="form-text">Separate categories with commas</div>
                </div>
                <div className="col-12">
                  <label className="form-label">Tags</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profile.tags.join(', ')}
                    onChange={(e) => handleArrayChange('tags', e.target.value)}
                    disabled={!editing}
                    placeholder="e.g., online courses, tutorials, certification"
                  />
                  <div className="form-text">Separate tags with commas</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Images and Settings */}
        <div className="col-lg-4">
          {/* Logo and Banner */}
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <FaImage className="me-2" />
                Branding
              </h5>
            </div>
            <div className="card-body">
              <div className="mb-4">
                <label className="form-label">Logo</label>
                <div className="logo-upload">
                  {profile.logo ? (
                    <img src={profile.logo} alt="Logo" className="logo-preview" />
                  ) : (
                    <div className="logo-placeholder">
                      <FaImage size={32} className="text-muted" />
                      <div className="text-muted mt-2">No logo uploaded</div>
                    </div>
                  )}
                  {editing && (
                    <div className="upload-overlay">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e.target.files[0], 'logo')}
                        className="file-input"
                        id="logo-upload"
                      />
                      <label htmlFor="logo-upload" className="btn btn-sm btn-primary">
                        <FaUpload className="me-1" />
                        Upload Logo
                      </label>
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <label className="form-label">Banner</label>
                <div className="banner-upload">
                  {profile.banner ? (
                    <img src={profile.banner} alt="Banner" className="banner-preview" />
                  ) : (
                    <div className="banner-placeholder">
                      <FaImage size={32} className="text-muted" />
                      <div className="text-muted mt-2">No banner uploaded</div>
                    </div>
                  )}
                  {editing && (
                    <div className="upload-overlay">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e.target.files[0], 'banner')}
                        className="file-input"
                        id="banner-upload"
                      />
                      <label htmlFor="banner-upload" className="btn btn-sm btn-primary">
                        <FaUpload className="me-1" />
                        Upload Banner
                      </label>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Social Media */}
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <FaGlobe className="me-2" />
                Social Media
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label">Facebook</label>
                  <input
                    type="url"
                    className="form-control"
                    name="socialMedia.facebook"
                    value={profile.socialMedia.facebook}
                    onChange={handleInputChange}
                    disabled={!editing}
                    placeholder="https://facebook.com/yourpage"
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Twitter</label>
                  <input
                    type="url"
                    className="form-control"
                    name="socialMedia.twitter"
                    value={profile.socialMedia.twitter}
                    onChange={handleInputChange}
                    disabled={!editing}
                    placeholder="https://twitter.com/youraccount"
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Instagram</label>
                  <input
                    type="url"
                    className="form-control"
                    name="socialMedia.instagram"
                    value={profile.socialMedia.instagram}
                    onChange={handleInputChange}
                    disabled={!editing}
                    placeholder="https://instagram.com/youraccount"
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">LinkedIn</label>
                  <input
                    type="url"
                    className="form-control"
                    name="socialMedia.linkedin"
                    value={profile.socialMedia.linkedin}
                    onChange={handleInputChange}
                    disabled={!editing}
                    placeholder="https://linkedin.com/company/yourcompany"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Profile Settings */}
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <FaFileAlt className="me-2" />
                Profile Settings
              </h5>
            </div>
            <div className="card-body">
              <div className="form-check mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="settings.publicProfile"
                  checked={profile.settings.publicProfile}
                  onChange={handleInputChange}
                  disabled={!editing}
                  id="publicProfile"
                />
                <label className="form-check-label" htmlFor="publicProfile">
                  Public Profile
                </label>
                <div className="form-text">Allow customers to view your profile page</div>
              </div>
              
              <div className="form-check mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="settings.showContact"
                  checked={profile.settings.showContact}
                  onChange={handleInputChange}
                  disabled={!editing}
                  id="showContact"
                />
                <label className="form-check-label" htmlFor="showContact">
                  Show Contact Information
                </label>
                <div className="form-text">Display contact details on your profile</div>
              </div>
              
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="settings.allowMessages"
                  checked={profile.settings.allowMessages}
                  onChange={handleInputChange}
                  disabled={!editing}
                  id="allowMessages"
                />
                <label className="form-check-label" htmlFor="allowMessages">
                  Allow Customer Messages
                </label>
                <div className="form-text">Let customers send you direct messages</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorProfile;