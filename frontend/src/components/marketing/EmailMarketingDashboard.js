import React, {useState, useEffect, useCallback} from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import './EmailMarketingDashboard.css';

const EmailMarketingDashboard = () => {
  const location = useLocation();
  const [providers, setProviders] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Check for success message from location state (e.g., after connecting a provider)
    if (location.state && location.state.success && location.state.message) {
      setSuccessMessage(location.state.message);
      
      // Clear the success message after 5 seconds
      const timer = setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [location]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch providers
      const providersResponse = await axios.get('/api/email-marketing/providers');
      setProviders(providersResponse.data);
      
      // For now, we'll use placeholder data for campaigns and templates
      // In a real implementation, you would fetch these from the API
      setCampaigns([]);
      setTemplates([]);
      
      setError('');
    } catch (err) {
      console.error('Error fetching email marketing data:', err);
      setError('Failed to load email marketing data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="email-marketing-dashboard loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading email marketing dashboard...</p>
      </div>
    );
  }

  return (
    <div className="email-marketing-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Email Marketing</h1>
          <p>Manage your email marketing campaigns, templates, and provider connections.</p>
        </div>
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
      
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-envelope"></i>
          </div>
          <div className="stat-content">
            <div className="stat-value">{providers.length}</div>
            <div className="stat-label">Connected Providers</div>
          </div>
          <Link to="/email-marketing/providers" className="stat-link">
            <i className="fas fa-arrow-right"></i>
          </Link>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-paper-plane"></i>
          </div>
          <div className="stat-content">
            <div className="stat-value">{campaigns.length}</div>
            <div className="stat-label">Campaigns</div>
          </div>
          <Link to="/email-marketing/campaigns" className="stat-link">
            <i className="fas fa-arrow-right"></i>
          </Link>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-file-alt"></i>
          </div>
          <div className="stat-content">
            <div className="stat-value">{templates.length}</div>
            <div className="stat-label">Email Templates</div>
          </div>
          <Link to="/email-marketing/templates" className="stat-link">
            <i className="fas fa-arrow-right"></i>
          </Link>
        </div>
      </div>
      
      <div className="dashboard-sections">
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Email Service Providers</h2>
            <Link to="/email-marketing/providers" className="btn btn-outline-primary">
              Manage Providers
            </Link>
          </div>
          
          {providers.length === 0 ? (
            <div className="empty-section">
              <p>No email service providers connected yet.</p>
              <Link to="/email-marketing/providers/connect" className="btn btn-primary">
                <i className="fas fa-plus"></i> Connect Provider
              </Link>
            </div>
          ) : (
            <div className="providers-preview">
              {providers.slice(0, 3).map(provider => (
                <div key={provider._id} className="provider-card-small">
                  <div className="provider-icon">
                    <i className={`fas ${getProviderIcon(provider.providerName)}`}></i>
                  </div>
                  <div className="provider-info">
                    <h3>{provider.providerName}</h3>
                    <span className={`status-badge ${provider.isVerified ? 'verified' : 'unverified'}`}>
                      {provider.isVerified ? 'Verified' : 'Not Verified'}
                    </span>
                  </div>
                </div>
              ))}
              
              {providers.length > 3 && (
                <div className="more-indicator">
                  <span>+{providers.length - 3} more</span>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Quick Actions</h2>
          </div>
          
          <div className="quick-actions">
            <Link to="/email-marketing/providers/connect" className="action-card">
              <div className="action-icon">
                <i className="fas fa-plug"></i>
              </div>
              <div className="action-text">Connect Provider</div>
            </Link>
            
            <Link to="/email-marketing/campaigns/create" className="action-card">
              <div className="action-icon">
                <i className="fas fa-paper-plane"></i>
              </div>
              <div className="action-text">Create Campaign</div>
            </Link>
            
            <Link to="/email-marketing/templates/create" className="action-card">
              <div className="action-icon">
                <i className="fas fa-file-alt"></i>
              </div>
              <div className="action-text">Create Template</div>
            </Link>
            
            <Link to="/email-marketing/subscribers" className="action-card">
              <div className="action-icon">
                <i className="fas fa-users"></i>
              </div>
              <div className="action-text">Manage Subscribers</div>
            </Link>
          </div>
        </div>
      </div>
      
      <div className="dashboard-section">
        <div className="section-header">
          <h2>Getting Started</h2>
        </div>
        
        <div className="getting-started">
          <div className="step-card">
            <div className="step-number">1</div>
            <div className="step-content">
              <h3>Connect Email Provider</h3>
              <p>Start by connecting your email service provider like Mailchimp, SendGrid, or others.</p>
              <Link to="/email-marketing/providers/connect" className="btn btn-outline-primary">
                Connect Provider
              </Link>
            </div>
          </div>
          
          <div className="step-card">
            <div className="step-number">2</div>
            <div className="step-content">
              <h3>Create Email Templates</h3>
              <p>Design reusable email templates for your marketing campaigns.</p>
              <Link to="/email-marketing/templates/create" className="btn btn-outline-primary">
                Create Template
              </Link>
            </div>
          </div>
          
          <div className="step-card">
            <div className="step-number">3</div>
            <div className="step-content">
              <h3>Launch Campaigns</h3>
              <p>Create and schedule email campaigns to engage with your audience.</p>
              <Link to="/email-marketing/campaigns/create" className="btn btn-outline-primary">
                Create Campaign
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function to get provider icon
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

export default EmailMarketingDashboard;
