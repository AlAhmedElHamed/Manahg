import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getEmailProviders, testEmailProvider, deleteEmailProvider } from '../../../services/schoolService';
import './EmailProviders.css';

const EmailProviders = () => {
  const { t } = useTranslation('email');
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleTestConnection = useCallback(async (providerId) => {
    try {
      const provider = providers.find(p => p.id === providerId);
      if (!provider) return;

      provider.testing = true;
      setProviders([...providers]);

      const testResult = await testEmailProvider(providerId);
      
      const updatedProviders = providers.map(p => {
        if (p.id === providerId) {
          return { ...p, isVerified: testResult.isVerified, testing: false };
        }
        return p;
      });
      
      setProviders(updatedProviders);
      
      if (testResult.isVerified) {
        setSuccessMessage(t('providerConnectionSuccess', 'Connection to {{provider}} is successful!', { provider: provider.name }));
      } else {
        setError(t('providerConnectionFailed', 'Connection to {{provider}} failed. Please check your credentials.', { provider: provider.name }));
      }

      // Clear messages after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
        setError('');
      }, 5000);
    } catch (err) {
      console.error('Error testing provider connection:', err);
      
      const updatedProviders = providers.map(p => {
        if (p.id === providerId) {
          return { ...p, testing: false };
        }
        return p;
      });
      
      setProviders(updatedProviders);
      setError(t('providerTestError', 'Failed to test connection. Please try again.'));
    }
  }, [providers, t]);

  const fetchProviders = useCallback(async () => {
    try {
      setLoading(true);
      const providersData = await getEmailProviders();
      setProviders(providersData || []);
      setError('');
    } catch (err) {
      console.error('Error fetching email providers:', err);
      setError(t('providersLoadError', 'Failed to load email service providers. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  const handleDeleteProvider = async (providerId) => {
    if (!window.confirm(t('confirmDeleteProvider', 'Are you sure you want to delete this email service provider connection?'))) {
      return;
    }
    
    try {
      await deleteEmailProvider(providerId);
      
      const updatedProviders = providers.filter(p => p.id !== providerId);
      setProviders(updatedProviders);
      
      setSuccessMessage(t('providerDeleteSuccess', 'Email service provider connection deleted successfully.'));
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error deleting provider:', err);
      setError(t('providerDeleteError', 'Failed to delete provider. Please try again.'));
    }
  };

  const getProviderIcon = (providerName) => {
    if (!providerName) return 'fa-at';
    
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
          <button className="close-btn" onClick={() => setError('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      {successMessage && (
        <div className="alert alert-success">
          <i className="fas fa-check-circle"></i> {successMessage}
          <button className="close-btn" onClick={() => setSuccessMessage('')}>
            <i className="fas fa-times"></i>
          </button>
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
            <div key={provider.id} className={`provider-card ${provider.isActive ? '' : 'inactive'}`}>
              <div className="provider-header">
                <div className="provider-icon">
                  <i className={`fas ${getProviderIcon(provider.name)}`}></i>
                </div>
                <div className="provider-title">
                  <h3>{provider.name}</h3>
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
                  onClick={() => handleTestConnection(provider.id)}
                  disabled={provider.testing}
                >
                  {provider.testing ? (
                    <><i className="fas fa-spinner fa-spin"></i> Testing</>
                  ) : (
                    <><i className="fas fa-sync-alt"></i> Test Connection</>
                  )}
                </button>
                
                <Link 
                  to={`/email-marketing/providers/${provider.id}/edit`} 
                  className="btn btn-outline-secondary"
                >
                  <i className="fas fa-edit"></i> {t('edit', 'Edit')}
                </Link>
                
                <button 
                  className="btn btn-outline-danger"
                  onClick={() => handleDeleteProvider(provider.id)}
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
