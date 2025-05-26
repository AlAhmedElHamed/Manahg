import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './EditEmailProvider.css';

const EditEmailProvider = () => {
  const { providerId } = useParams();
  const navigate = useNavigate();
  
  const [provider, setProvider] = useState(null);
  const [formData, setFormData] = useState({
    apiKey: '',
    secretKey: '',
    domain: '',
    isActive: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [lists, setLists] = useState([]);
  const [loadingLists, setLoadingLists] = useState(false);

  useEffect(() => {
    fetchProvider();
  }, [providerId]);

  const fetchProvider = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/email-marketing/providers/${providerId}`);
      
      setProvider(response.data);
      setFormData({
        apiKey: '',  // We don't receive the actual API key for security reasons
        secretKey: '', // We don't receive the actual secret key for security reasons
        domain: response.data.domain || '',
        isActive: response.data.isActive
      });
      
      setError('');
    } catch (err) {
      console.error('Error fetching provider details:', err);
      
      if (err.response && err.response.status === 404) {
        setError('Email provider not found.');
      } else {
        setError('Failed to load provider details. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchLists = async () => {
    try {
      setLoadingLists(true);
      const response = await axios.get(`/api/email-marketing/providers/${providerId}/lists`);
      setLists(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching provider lists:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to load provider lists. Please check your connection settings.');
      }
    } finally {
      setLoadingLists(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError('');
      
      // Only include fields that have values
      const updateData = {};
      if (formData.apiKey) updateData.apiKey = formData.apiKey;
      if (formData.secretKey) updateData.secretKey = formData.secretKey;
      if (formData.domain !== undefined) updateData.domain = formData.domain;
      if (formData.isActive !== undefined) updateData.isActive = formData.isActive;
      
      const response = await axios.put(`/api/email-marketing/providers/${providerId}`, updateData);
      
      setProvider(response.data.provider);
      
      // Clear sensitive fields
      setFormData(prevData => ({
        ...prevData,
        apiKey: '',
        secretKey: ''
      }));
      
      alert('Provider settings updated successfully!');
    } catch (err) {
      console.error('Error updating provider:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to update provider settings. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    try {
      setError('');
      const response = await axios.post(`/api/email-marketing/providers/${providerId}/test`);
      
      if (response.data.isVerified) {
        alert('Connection test successful!');
        
        // Update provider state with new verification status
        setProvider(prevProvider => ({
          ...prevProvider,
          isVerified: true
        }));
      } else {
        setError('Connection test failed. Please check your credentials.');
      }
    } catch (err) {
      console.error('Error testing connection:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to test connection. Please try again.');
      }
    }
  };

  const getProviderIcon = (providerName) => {
    switch (providerName.toLowerCase()) {
      case 'mailchimp':
        return 'fa-envelope';
      case 'sendgrid':
        return 'fa-paper-plane';
      case 'convertkit':
        return 'fa-envelope-open';
      case 'activecampaign':
        return 'fa-envelope-square';
      case 'aweber':
        return 'fa-mail-bulk';
      case 'getresponse':
        return 'fa-reply-all';
      default:
        return 'fa-at';
    }
  };

  if (loading) {
    return (
      <div className="edit-email-provider loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading provider details...</p>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="edit-email-provider error">
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle"></i> {error || 'Provider not found'}
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/email-marketing/providers')}
        >
          Back to Providers
        </button>
      </div>
    );
  }

  return (
    <div className="edit-email-provider">
      <div className="edit-header">
        <div className="header-content">
          <h1>
            <i className={`fas ${getProviderIcon(provider.providerName)}`}></i>
            {provider.providerName} Settings
          </h1>
          <p>Manage your connection to {provider.providerName}.</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate('/email-marketing/providers')}
          >
            <i className="fas fa-arrow-left"></i> Back to Providers
          </button>
        </div>
      </div>
      
      {error && (
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle"></i> {error}
        </div>
      )}
      
      <div className="edit-content">
        <div className="provider-details">
          <div className="details-header">
            <h2>Provider Information</h2>
            <span className={`status-badge ${provider.isVerified ? 'verified' : 'unverified'}`}>
              {provider.isVerified ? 'Verified' : 'Not Verified'}
            </span>
          </div>
          
          <div className="detail-item">
            <span className="detail-label">Provider Name:</span>
            <span className="detail-value">{provider.providerName}</span>
          </div>
          
          <div className="detail-item">
            <span className="detail-label">Connected On:</span>
            <span className="detail-value">{new Date(provider.createdAt).toLocaleDateString()}</span>
          </div>
          
          <div className="detail-item">
            <span className="detail-label">Last Updated:</span>
            <span className="detail-value">{new Date(provider.updatedAt).toLocaleDateString()}</span>
          </div>
          
          <div className="detail-item">
            <span className="detail-label">Status:</span>
            <span className="detail-value">{provider.isActive ? 'Active' : 'Inactive'}</span>
          </div>
          
          <div className="detail-actions">
            <button 
              className="btn btn-primary"
              onClick={handleTestConnection}
            >
              <i className="fas fa-sync-alt"></i> Test Connection
            </button>
            {provider.isVerified && (
              <button 
                className="btn btn-outline-primary"
                onClick={fetchLists}
                disabled={loadingLists}
              >
                {loadingLists ? (
                  <><i className="fas fa-spinner fa-spin"></i> Loading Lists...</>
                ) : (
                  <><i className="fas fa-list"></i> View Lists</>
                )}
              </button>
            )}
          </div>
        </div>
        
        <div className="provider-form">
          <h2>Update Settings</h2>
          <p>Update your API credentials or connection settings. Leave fields blank to keep current values.</p>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="apiKey">API Key</label>
              <input
                type="password"
                id="apiKey"
                name="apiKey"
                value={formData.apiKey}
                onChange={handleInputChange}
                placeholder="Enter new API Key (leave blank to keep current)"
              />
              <small>Only enter if you want to update your API key.</small>
            </div>
            
            {(provider.providerName === 'aweber' || provider.providerName === 'custom') && (
              <div className="form-group">
                <label htmlFor="secretKey">Secret Key</label>
                <input
                  type="password"
                  id="secretKey"
                  name="secretKey"
                  value={formData.secretKey}
                  onChange={handleInputChange}
                  placeholder="Enter new Secret Key (leave blank to keep current)"
                />
              </div>
            )}
            
            {(provider.providerName === 'activecampaign' || provider.providerName === 'custom') && (
              <div className="form-group">
                <label htmlFor="domain">Domain</label>
                <input
                  type="text"
                  id="domain"
                  name="domain"
                  value={formData.domain}
                  onChange={handleInputChange}
                  placeholder={provider.providerName === 'activecampaign' 
                    ? "Enter your ActiveCampaign URL (e.g., https://account.api-us1.com)" 
                    : "Enter your domain"
                  }
                />
              </div>
            )}
            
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
              <small>Deactivate to temporarily disable this provider without deleting it.</small>
            </div>
            
            <div className="form-actions">
              <button 
                type="button" 
                className="btn btn-outline-secondary"
                onClick={() => navigate('/email-marketing/providers')}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? (
                  <><i className="fas fa-spinner fa-spin"></i> Saving...</>
                ) : (
                  <>Save Changes</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
      
      {lists.length > 0 && (
        <div className="provider-lists">
          <h2>Available Lists</h2>
          <p>These are the lists/audiences available in your {provider.providerName} account.</p>
          
          <div className="lists-table">
            <div className="table-header">
              <div className="table-cell list-name">List Name</div>
              <div className="table-cell list-id">ID</div>
              <div className="table-cell list-members">Members</div>
              <div className="table-cell list-created">Created</div>
            </div>
            
            {lists.map(list => (
              <div key={list.id} className="table-row">
                <div className="table-cell list-name">{list.name}</div>
                <div className="table-cell list-id">{list.id}</div>
                <div className="table-cell list-members">{list.memberCount}</div>
                <div className="table-cell list-created">
                  {new Date(list.dateCreated).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EditEmailProvider;
