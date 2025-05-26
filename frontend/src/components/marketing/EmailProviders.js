import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './EmailProviders.css';

const EmailProviders = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  

const handleTestConnection = useCallback(async (providerId) => { {
    try {
      const provider = providers.find(p => p._id === providerId);
      if (!provider) return;

      provider.testing = true;
      setProviders([...providers]);

      const response = await axios.post(`/api/email-marketing/providers/${providerId}/test`);
      
      const updatedProviders = providers.map(p => {
        if (p._id === providerId) {
          return { ...p, isVerified: response.data.isVerified, testing: false }, []);\n\nconst fetchProviders = useCallback(async () => { {
    try {
      setLoading(true);
      const response = await axios.get('/api/email-marketing/providers');
      setProviders(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching email providers:', err);
      setError('Failed to load email service providers. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);\n\n  useEffect(() => {
    fetchProviders();
  }, []);

  

  
        }
        return p;
      });
      
      setProviders(updatedProviders);
      
      if (response.data.isVerified) {
        alert(`Connection to ${provider.providerName} is successful!`);
      } else {
        alert(`Connection to ${provider.providerName} failed. Please check your credentials.`);
      }
    } catch (err) {
      console.error('Error testing provider connection:', err);
      
      const updatedProviders = providers.map(p => {
        if (p._id === providerId) {
          return { ...p, testing: false };
        }
        return p;
      });
      
      setProviders(updatedProviders);
      
      alert('Failed to test connection. Please try again.');
    }
  };

  const handleDeleteProvider = async (providerId) => {
    if (!window.confirm('Are you sure you want to delete this email service provider connection?')) {
      return;
    }
    
    try {
      await axios.delete(`/api/email-marketing/providers/${providerId}`);
      
      const updatedProviders = providers.filter(p => p._id !== providerId);
      setProviders(updatedProviders);
      
      alert('Email service provider connection deleted successfully.');
    } catch (err) {
      console.error('Error deleting provider:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        alert(err.response.data.message);
      } else {
        alert('Failed to delete provider. Please try again.');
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

  const getProviderStatusClass = (provider) => {
    if (provider.testing) return 'status-testing';
    return provider.isVerified ? 'status-verified' : 'status-unverified';
  };

  const getProviderStatusText = (provider) => {
    if (provider.testing) return 'Testing...';
    return provider.isVerified ? 'Verified' : 'Not Verified';
  };

  if (loading) {
    return (
      <div className="email-providers loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading email service providers...</p>
      </div>
    );
  }

  return (
    <div className="email-providers">
      <div className="providers-header">
        <h1>Email Service Providers</h1>
        <p>Connect your email marketing services to create campaigns and automate your email marketing.</p>
        <Link to="/email-marketing/providers/connect" className="btn btn-primary">
          <i className="fas fa-plus"></i> Connect New Provider
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle"></i> {error}
        </div>
      )}

      {providers.length === 0 ? (
        <div className="no-providers">
          <div className="empty-state">
            <i className="fas fa-envelope"></i>
            <h2>No Email Providers Connected</h2>
            <p>Connect your favorite email marketing service to start creating campaigns.</p>
            <Link to="/email-marketing/providers/connect" className="btn btn-primary">
              Connect Provider
            </Link>
          </div>
        </div>
      ) : (
        <div className="providers-grid">
          {providers.map(provider => (
            <div key={provider._id} className={`provider-card ${provider.isActive ? '' : 'inactive'}`}>
              <div className="provider-header">
                <div className="provider-icon">
                  <i className={`fas ${getProviderIcon(provider.providerName)}`}></i>
                </div>
                <div className="provider-title">
                  <h3>{provider.providerName}</h3>
                  <span className={`provider-status ${getProviderStatusClass(provider)}`}>
                    {getProviderStatusText(provider)}
                  </span>
                </div>
              </div>
              
              <div className="provider-details">
                <div className="detail-item">
                  <span className="detail-label">Connected On:</span>
                  <span className="detail-value">{new Date(provider.createdAt).toLocaleDateString()}</span>
                </div>
                {provider.domain && (
                  <div className="detail-item">
                    <span className="detail-label">Domain:</span>
                    <span className="detail-value">{provider.domain}</span>
                  </div>
                )}
                <div className="detail-item">
                  <span className="detail-label">Status:</span>
                  <span className="detail-value">{provider.isActive ? 'Active' : 'Inactive'}</span>
                </div>
              </div>
              
              <div className="provider-actions">
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => handleTestConnection(provider._id)}
                  disabled={provider.testing}
                >
                  {provider.testing ? (
                    <><i className="fas fa-spinner fa-spin"></i> Testing</>
                  ) : (
                    <><i className="fas fa-sync-alt"></i> Test Connection</>
                  )}
                </button>
                
                <Link 
                  to={`/email-marketing/providers/${provider._id}/edit`} 
                  className="btn btn-outline-secondary"
                >
                  <i className="fas fa-cog"></i> Settings
                </Link>
                
                <button 
                  className="btn btn-outline-danger"
                  onClick={() => handleDeleteProvider(provider._id)}
                >
                  <i className="fas fa-trash-alt"></i> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmailProviders;
