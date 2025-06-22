import React, {useState, useEffect, useCallback} from 'react';
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getEmailMarketingDashboardData, getEmailProviders, getEmailCampaigns, getEmailTemplates } from '../../../services/schoolService';
import marketingService from '../../../services/marketingService';
import './EmailMarketingDashboard.css';

const EmailMarketingDashboard = () => {
  const location = useLocation();
  const { t } = useTranslation('email');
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

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Phase 5.1: Enhanced email marketing with new marketing service integration
      try {
        // Try new marketing service first for enhanced features
        const [dashboardData, seoSettings, socialMediaSettings] = await Promise.all([
          getEmailMarketingDashboardData(),
          marketingService.getSEOSettings().catch(() => null),
          marketingService.getSocialMediaSettings().catch(() => null)
        ]);
        
        setProviders(dashboardData.providers || []);
        setCampaigns(dashboardData.campaigns || []);
        setTemplates(dashboardData.templates || []);
        
        // Store additional marketing data for enhanced features
        if (seoSettings) {
          console.log('SEO settings loaded for enhanced email marketing');
        }
        if (socialMediaSettings) {
          console.log('Social media settings loaded for cross-platform integration');
        }
        
      } catch (dashboardError) {
        console.error('Error fetching enhanced dashboard data, falling back to individual calls:', dashboardError);
        
        // Fallback to individual API calls if the dashboard endpoint fails
        const [providersData, campaignsData, templatesData] = await Promise.all([
          getEmailProviders(),
          getEmailCampaigns(),
          getEmailTemplates()
        ]);
        
        setProviders(providersData || []);
        setCampaigns(campaignsData || []);
        setTemplates(templatesData || []);
      }
      
      setError('');
    } catch (err) {
      console.error('Error fetching email marketing data:', err);
      setError(t('dashboardLoadError', 'Failed to load email marketing data. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [t]);
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);



  if (loading) {
    return (
      <div className="email-marketing-dashboard loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>{t('loadingDashboard', 'Loading email marketing dashboard...')}</p>
      </div>
    );
  }

  return (
    <div className="email-marketing-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>{t('emailMarketing', 'Email Marketing')}</h1>
          <p>{t('emailMarketingDescription', 'Manage your email marketing campaigns, templates, and provider connections.')}</p>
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
            <div className="stat-label">{t('connectedProviders', 'Connected Providers')}</div>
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
            <div className="stat-label">{t('campaigns', 'Campaigns')}</div>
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
            <div className="stat-label">{t('emailTemplates', 'Email Templates')}</div>
          </div>
          <Link to="/email-marketing/templates" className="stat-link">
            <i className="fas fa-arrow-right"></i>
          </Link>
        </div>
      </div>
      
      <div className="dashboard-sections">
        <div className="dashboard-section">
          <div className="section-header">
            <h2>{t('emailServiceProviders', 'Email Service Providers')}</h2>
            <Link to="/email-marketing/providers" className="btn btn-outline-primary">
              {t('manageProviders', 'Manage Providers')}
            </Link>
          </div>
          
          {providers.length === 0 ? (
            <div className="empty-section">
              <p>{t('noProvidersConnected', 'No email service providers connected yet.')}</p>
              <Link to="/email-marketing/providers/connect" className="btn btn-primary">
                <i className="fas fa-plus"></i> {t('connectProvider', 'Connect Provider')}
              </Link>
            </div>
          ) : (
            <div className="providers-preview">
              {providers.slice(0, 3).map(provider => (
                <div key={provider.id} className="provider-card-small">
                  <div className="provider-icon">
                    <i className={`fas ${getProviderIcon(provider.name)}`}></i>
                  </div>
                  <div className="provider-info">
                    <h3>{provider.name}</h3>
                    <span className={`status-badge ${provider.isVerified ? 'verified' : 'unverified'}`}>
                      {provider.isVerified ? t('verified', 'Verified') : t('notVerified', 'Not Verified')}
                    </span>
                  </div>
                </div>
              ))}
              
              {providers.length > 3 && (
                <div className="more-indicator">
                  <span>{t('moreProviders', '+{{count}} more', { count: providers.length - 3 })}</span>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="dashboard-section">
          <div className="section-header">
            <h2>{t('quickActions', 'Quick Actions')}</h2>
          </div>
          
          <div className="quick-actions">
            <Link to="/email-marketing/providers/connect" className="action-card">
              <div className="action-icon">
                <i className="fas fa-plug"></i>
              </div>
              <div className="action-text">{t('connectProvider', 'Connect Provider')}</div>
            </Link>
            
            <Link to="/email-marketing/campaigns/create" className="action-card">
              <div className="action-icon">
                <i className="fas fa-paper-plane"></i>
              </div>
              <div className="action-text">{t('createCampaign', 'Create Campaign')}</div>
            </Link>
            
            <Link to="/email-marketing/templates/create" className="action-card">
              <div className="action-icon">
                <i className="fas fa-file-alt"></i>
              </div>
              <div className="action-text">{t('createTemplate', 'Create Template')}</div>
            </Link>
            
            <Link to="/email-marketing/subscribers" className="action-card">
              <div className="action-icon">
                <i className="fas fa-users"></i>
              </div>
              <div className="action-text">{t('manageSubscribers', 'Manage Subscribers')}</div>
            </Link>
          </div>
        </div>
      </div>
      
      <div className="dashboard-section">
        <div className="section-header">
          <h2>{t('gettingStarted', 'Getting Started')}</h2>
        </div>
        
        <div className="getting-started">
          <div className="step-card">
            <div className="step-number">1</div>
            <div className="step-content">
              <h3>{t('connectEmailProvider', 'Connect Email Provider')}</h3>
              <p>{t('connectProviderDescription', 'Start by connecting your email service provider like Mailchimp, SendGrid, or others.')}</p>
              <Link to="/email-marketing/providers/connect" className="btn btn-outline-primary">
                {t('connectProvider', 'Connect Provider')}
              </Link>
            </div>
          </div>
          
          <div className="step-card">
            <div className="step-number">2</div>
            <div className="step-content">
              <h3>{t('createEmailTemplates', 'Create Email Templates')}</h3>
              <p>{t('createTemplatesDescription', 'Design reusable email templates for your marketing campaigns.')}</p>
              <Link to="/email-marketing/templates/create" className="btn btn-outline-primary">
                {t('createTemplate', 'Create Template')}
              </Link>
            </div>
          </div>
          
          <div className="step-card">
            <div className="step-number">3</div>
            <div className="step-content">
              <h3>{t('launchCampaigns', 'Launch Campaigns')}</h3>
              <p>{t('launchCampaignsDescription', 'Create and schedule email campaigns to engage with your audience.')}</p>
              <Link to="/email-marketing/campaigns/create" className="btn btn-outline-primary">
                {t('createCampaign', 'Create Campaign')}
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

export default EmailMarketingDashboard;
