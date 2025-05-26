import React, {useState, useCallback} from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ConnectEmailProvider.css';

const ConnectEmailProvider = () => {
  const navigate = useNavigate();
  const [selectedProvider, setSelectedProvider] = useState('');
  const [formData, setFormData] = useState({
    apiKey: '',
    secretKey: '',
    domain: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const providers = [
    { id: 'mailchimp', name: 'Mailchimp', icon: 'fa-envelope', fields: ['apiKey'] },
    { id: 'sendgrid', name: 'SendGrid', icon: 'fa-paper-plane', fields: ['apiKey'] },
    { id: 'convertkit', name: 'ConvertKit', icon: 'fa-envelope-open', fields: ['apiKey'] },
    { id: 'activecampaign', name: 'ActiveCampaign', icon: 'fa-envelope-square', fields: ['apiKey', 'domain'] },
    { id: 'aweber', name: 'AWeber', icon: 'fa-mail-bulk', fields: ['apiKey', 'secretKey'] },
    { id: 'getresponse', name: 'GetResponse', icon: 'fa-reply-all', fields: ['apiKey'] },
    { id: 'custom', name: 'Custom SMTP', icon: 'fa-at', fields: ['apiKey', 'secretKey', 'domain'] }
  ];

  const handleProviderSelect = (providerId) => {
    setSelectedProvider(providerId);
    setFormData({
      apiKey: '',
      secretKey: '',
      domain: ''
    });
    setError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedProvider) {
      setError('Please select an email service provider.');
      return;
    }
    
    const selectedProviderObj = providers.find(p => p.id === selectedProvider);
    
    // Validate required fields
    for (const field of selectedProviderObj.fields) {
      if (!formData[field]) {
        setError(`${field.charAt(0).toUpperCase() + field.slice(1)} is required for ${selectedProviderObj.name}.`);
        return;
      }
    }
    
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.post('/api/email-marketing/providers', {
        providerName: selectedProvider,
        apiKey: formData.apiKey,
        secretKey: formData.secretKey,
        domain: formData.domain
      });
      
      // Navigate back to providers list on success
      navigate('/email-marketing/providers', { 
        state: { 
          success: true, 
          message: `Successfully connected to ${selectedProviderObj.name}!` 
        } 
      });
    } catch (err) {
      console.error('Error connecting provider:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError(`Failed to connect to ${selectedProviderObj.name}. Please check your credentials and try again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const renderProviderForm = () => {
    if (!selectedProvider) return null;
    
    const provider = providers.find(p => p.id === selectedProvider);
    
    return (
      <div className="provider-form">
        <h2>Connect to {provider.name}</h2>
        <p>Enter your {provider.name} API credentials to connect your account.</p>
        
        <form onSubmit={handleSubmit}>
          {provider.fields.includes('apiKey') && (
            <div className="form-group">
              <label htmlFor="apiKey">API Key</label>
              <input
                type="text"
                id="apiKey"
                name="apiKey"
                value={formData.apiKey}
                onChange={handleInputChange}
                placeholder={`Enter your ${provider.name} API Key`}
                required
              />
              <small>You can find your API key in your {provider.name} account settings.</small>
            </div>
          )}
          
          {provider.fields.includes('secretKey') && (
            <div className="form-group">
              <label htmlFor="secretKey">Secret Key</label>
              <input
                type="password"
                id="secretKey"
                name="secretKey"
                value={formData.secretKey}
                onChange={handleInputChange}
                placeholder="Enter your Secret Key"
                required
              />
            </div>
          )}
          
          {provider.fields.includes('domain') && (
            <div className="form-group">
              <label htmlFor="domain">Domain</label>
              <input
                type="text"
                id="domain"
                name="domain"
                value={formData.domain}
                onChange={handleInputChange}
                placeholder={provider.id === 'activecampaign' 
                  ? "Enter your ActiveCampaign URL (e.g., https://account.api-us1.com)" 
                  : "Enter your domain"
                }
                required
              />
            </div>
          )}
          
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
              disabled={loading}
            >
              {loading ? (
                <><i className="fas fa-spinner fa-spin"></i> Connecting...</>
              ) : (
                <>Connect</>
              )}
            </button>
          </div>
        </form>
      </div>
    );
  };

  return (
    <div className="connect-email-provider">
      <div className="connect-header">
        <h1>Connect Email Service Provider</h1>
        <p>Connect your email marketing service to create campaigns and automate your email marketing.</p>
      </div>
      
      {error && (
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle"></i> {error}
        </div>
      )}
      
      <div className="connect-content">
        <div className="providers-list">
          <h2>Select a Provider</h2>
          <div className="provider-options">
            {providers.map(provider => (
              <div 
                key={provider.id}
                className={`provider-option ${selectedProvider === provider.id ? 'selected' : ''}`}
                onClick={() => handleProviderSelect(provider.id)}
              >
                <div className="provider-icon">
                  <i className={`fas ${provider.icon}`}></i>
                </div>
                <div className="provider-name">{provider.name}</div>
              </div>
            ))}
          </div>
        </div>
        
        {renderProviderForm()}
      </div>
    </div>
  );
};

export default ConnectEmailProvider;
