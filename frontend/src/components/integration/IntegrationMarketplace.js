import React, {useState, useEffect, useCallback} from 'react';
import { FaSearch, FaFilter, FaStar, FaDownload, FaCheck, FaExternalLinkAlt, FaCode, FaShoppingCart, FaTools } from 'react-icons/fa';
import './IntegrationMarketplace.css';

const IntegrationMarketplace = () => {
  const [integrations, setIntegrations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [installedOnly, setInstalledOnly] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [showIntegrationDetails, setShowIntegrationDetails] = useState(false);
  
  
const openIntegrationDetails = useCallback((integration) => { {
    setSelectedIntegration(integration);
    setShowIntegrationDetails(true);
  }, []);// Fetch integrations and categories
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockCategories = [
      { id: 'analytics', name: 'Analytics' },
      { id: 'marketing', name: 'Marketing' },
      { id: 'payment', name: 'Payment Processing' },
      { id: 'crm', name: 'CRM' },
      { id: 'email', name: 'Email Marketing' },
      { id: 'social', name: 'Social Media' },
      { id: 'video', name: 'Video Hosting' },
      { id: 'automation', name: 'Automation' },
      { id: 'support', name: 'Customer Support' }
    ];
    
    const mockIntegrations = [
      {
        id: 1,
        name: 'Google Analytics',
        description: 'Track user behavior and course performance with Google Analytics integration.',
        category: 'analytics',
        logo: 'https://www.gstatic.com/analytics-suite/header/suite/v2/ic_analytics.svg',
        rating: 4.8,
        reviews: 342,
        installs: 15842,
        installed: true,
        version: '2.3.1',
        developer: 'Google',
        lastUpdated: '2025-04-15',
        pricing: 'Free',
        features: [
          'Real-time analytics',
          'Conversion tracking',
          'Custom event tracking',
          'User journey visualization',
          'Integration with Google Ads'
        ],
        requirements: [
          'Google Analytics account',
          'Admin access to your site'
        ],
        screenshots: [
          '/assets/images/integrations/google-analytics-1.jpg',
          '/assets/images/integrations/google-analytics-2.jpg'
        ],
        documentation: 'https://developers.google.com/analytics',
        supportUrl: 'https://support.google.com/analytics'
      },
      {
        id: 2,
        name: 'Mailchimp',
        description: 'Automate email marketing campaigns and manage subscriber lists with Mailchimp.',
        category: 'email',
        logo: 'https://cdn-images.mailchimp.com/icons/social-block-v2/color-link-48.png',
        rating: 4.6,
        reviews: 287,
        installs: 12453,
        installed: true,
        version: '3.1.0',
        developer: 'Mailchimp',
        lastUpdated: '2025-03-22',
        pricing: 'Free / Premium',
        features: [
          'Email list synchronization',
          'Automated course completion emails',
          'Student segmentation',
          'Email campaign analytics',
          'Custom email templates'
        ],
        requirements: [
          'Mailchimp account',
          'API key with appropriate permissions'
        ],
        screenshots: [
          '/assets/images/integrations/mailchimp-1.jpg',
          '/assets/images/integrations/mailchimp-2.jpg'
        ],
        documentation: 'https://mailchimp.com/developer/',
        supportUrl: 'https://mailchimp.com/contact/'
      },
      {
        id: 3,
        name: 'Stripe',
        description: 'Process payments securely with Stripe\'s powerful payment platform.',
        category: 'payment',
        logo: 'https://cdn.worldvectorlogo.com/logos/stripe-4.svg',
        rating: 4.9,
        reviews: 412,
        installs: 18934,
        installed: true,
        version: '4.2.1',
        developer: 'Stripe',
        lastUpdated: '2025-05-01',
        pricing: 'Transaction fees apply',
        features: [
          'Secure payment processing',
          'Multiple currency support',
          'Subscription billing',
          'Detailed transaction reporting',
          'Customizable checkout experience'
        ],
        requirements: [
          'Stripe account',
          'SSL certificate',
          'Webhook endpoint configuration'
        ],
        screenshots: [
          '/assets/images/integrations/stripe-1.jpg',
          '/assets/images/integrations/stripe-2.jpg'
        ],
        documentation: 'https://stripe.com/docs',
        supportUrl: 'https://support.stripe.com'
      },
      {
        id: 4,
        name: 'Zapier',
        description: 'Connect your course platform with 3,000+ apps without any code.',
        category: 'automation',
        logo: 'https://cdn.zapier.com/zapier/images/logos/zapier-logo.svg',
        rating: 4.7,
        reviews: 256,
        installs: 9876,
        installed: false,
        version: '2.0.3',
        developer: 'Zapier',
        lastUpdated: '2025-02-18',
        pricing: 'Free / Premium',
        features: [
          'Connect with 3,000+ apps',
          'Automated workflows',
          'Custom triggers and actions',
          'Multi-step zaps',
          'Schedule-based automation'
        ],
        requirements: [
          'Zapier account',
          'API access enabled'
        ],
        screenshots: [
          '/assets/images/integrations/zapier-1.jpg',
          '/assets/images/integrations/zapier-2.jpg'
        ],
        documentation: 'https://zapier.com/developer',
        supportUrl: 'https://zapier.com/help'
      },
      {
        id: 5,
        name: 'Intercom',
        description: 'Provide real-time customer support and engagement with Intercom.',
        category: 'support',
        logo: 'https://downloads.intercomcdn.com/i/o/85601/92bda8aaa047f6b3d7a7f923/1a49d7a8f8d6d4e4d02166eeb572cdd8.png',
        rating: 4.5,
        reviews: 189,
        installs: 7654,
        installed: false,
        version: '1.8.2',
        developer: 'Intercom',
        lastUpdated: '2025-01-30',
        pricing: 'Premium',
        features: [
          'Live chat support',
          'Targeted messaging',
          'Customer data insights',
          'Help center integration',
          'Automated responses'
        ],
        requirements: [
          'Intercom account',
          'JavaScript enabled on site'
        ],
        screenshots: [
          '/assets/images/integrations/intercom-1.jpg',
          '/assets/images/integrations/intercom-2.jpg'
        ],
        documentation: 'https://developers.intercom.com',
        supportUrl: 'https://www.intercom.com/help'
      },
      {
        id: 6,
        name: 'HubSpot',
        description: 'Manage your customer relationships and marketing campaigns with HubSpot.',
        category: 'crm',
        logo: 'https://www.hubspot.com/hubfs/assets/hubspot.com/style-guide/brand-guidelines/guidelines_the-logo.svg',
        rating: 4.6,
        reviews: 231,
        installs: 8765,
        installed: false,
        version: '3.4.1',
        developer: 'HubSpot',
        lastUpdated: '2025-03-10',
        pricing: 'Free / Premium',
        features: [
          'Contact management',
          'Lead tracking',
          'Marketing automation',
          'Sales pipeline',
          'Customer service tools'
        ],
        requirements: [
          'HubSpot account',
          'API key with appropriate permissions'
        ],
        screenshots: [
          '/assets/images/integrations/hubspot-1.jpg',
          '/assets/images/integrations/hubspot-2.jpg'
        ],
        documentation: 'https://developers.hubspot.com',
        supportUrl: 'https://help.hubspot.com'
      },
      {
        id: 7,
        name: 'Zoom',
        description: 'Host live classes and webinars directly from your course platform.',
        category: 'video',
        logo: 'https://zoom.us/docs/image/new-zoom-logo.png',
        rating: 4.7,
        reviews: 278,
        installs: 10234,
        installed: true,
        version: '2.1.5',
        developer: 'Zoom',
        lastUpdated: '2025-04-05',
        pricing: 'Free / Premium',
        features: [
          'Schedule meetings from dashboard',
          'Automated meeting links',
          'Recording integration',
          'Attendance tracking',
          'Breakout rooms'
        ],
        requirements: [
          'Zoom account',
          'OAuth credentials'
        ],
        screenshots: [
          '/assets/images/integrations/zoom-1.jpg',
          '/assets/images/integrations/zoom-2.jpg'
        ],
        documentation: 'https://marketplace.zoom.us/docs',
        supportUrl: 'https://support.zoom.us'
      },
      {
        id: 8,
        name: 'Facebook Pixel',
        description: 'Track conversions and optimize ad campaigns with Facebook Pixel.',
        category: 'marketing',
        logo: 'https://www.facebook.com/images/fb_icon_325x325.png',
        rating: 4.4,
        reviews: 198,
        installs: 9876,
        installed: false,
        version: '1.9.2',
        developer: 'Facebook',
        lastUpdated: '2025-02-28',
        pricing: 'Free',
        features: [
          'Conversion tracking',
          'Custom audience creation',
          'Ad performance optimization',
          'Event tracking',
          'Retargeting capabilities'
        ],
        requirements: [
          'Facebook Business account',
          'Admin access to your site'
        ],
        screenshots: [
          '/assets/images/integrations/facebook-pixel-1.jpg',
          '/assets/images/integrations/facebook-pixel-2.jpg'
        ],
        documentation: 'https://developers.facebook.com/docs/facebook-pixel',
        supportUrl: 'https://www.facebook.com/business/help'
      },
      {
        id: 9,
        name: 'Zendesk',
        description: 'Provide exceptional customer support with Zendesk\'s help desk solution.',
        category: 'support',
        logo: 'https://d1eipm3vz40hy0.cloudfront.net/images/social/zendesk-logo.jpg',
        rating: 4.5,
        reviews: 167,
        installs: 6543,
        installed: false,
        version: '2.3.0',
        developer: 'Zendesk',
        lastUpdated: '2025-03-15',
        pricing: 'Premium',
        features: [
          'Ticket management',
          'Knowledge base integration',
          'Customer portal',
          'Automated support workflows',
          'Support analytics'
        ],
        requirements: [
          'Zendesk account',
          'API credentials'
        ],
        screenshots: [
          '/assets/images/integrations/zendesk-1.jpg',
          '/assets/images/integrations/zendesk-2.jpg'
        ],
        documentation: 'https://developer.zendesk.com',
        supportUrl: 'https://support.zendesk.com'
      },
      {
        id: 10,
        name: 'Salesforce',
        description: 'Connect your course data with the world\'s leading CRM platform.',
        category: 'crm',
        logo: 'https://c1.sfdcstatic.com/content/dam/sfdc-docs/www/logos/logo-salesforce.svg',
        rating: 4.6,
        reviews: 203,
        installs: 7654,
        installed: false,
        version: '3.2.1',
        developer: 'Salesforce',
        lastUpdated: '2025-04-20',
        pricing: 'Premium',
        features: [
          'Lead management',
          'Customer data synchronization',
          'Sales pipeline integration',
          'Custom object mapping',
          'Advanced reporting'
        ],
        requirements: [
          'Salesforce account',
          'API access enabled',
          'Connected App configuration'
        ],
        screenshots: [
          '/assets/images/integrations/salesforce-1.jpg',
          '/assets/images/integrations/salesforce-2.jpg'
        ],
        documentation: 'https://developer.salesforce.com',
        supportUrl: 'https://help.salesforce.com'
      }
    ];
    
    setCategories(mockCategories);
    setIntegrations(mockIntegrations);
  }, []);
  
  // Filter integrations based on search, category, and installed status
  const filteredIntegrations = integrations.filter(integration => {
    const matchesSearch = integration.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         integration.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || integration.category === selectedCategory;
    
    const matchesInstalled = !installedOnly || integration.installed;
    
    return matchesSearch && matchesCategory && matchesInstalled;
  });
  
  // Sort integrations
  const sortedIntegrations = [...filteredIntegrations].sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return b.installs - a.installs;
      case 'rating':
        return b.rating - a.rating;
      case 'newest':
        return new Date(b.lastUpdated) - new Date(a.lastUpdated);
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });
  
  // Open integration details
  
  
  // Close integration details
  const closeIntegrationDetails = () => {
    setShowIntegrationDetails(false);
    setSelectedIntegration(null);
  };
  
  // Install/uninstall integration
  const toggleInstallation = (id) => {
    setIntegrations(prevIntegrations => 
      prevIntegrations.map(integration => 
        integration.id === id 
          ? { ...integration, installed: !integration.installed }
          : integration
      )
    );
  };
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Format number with commas
  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };
  
  return (
    <div className="integration-marketplace">
      <div className="marketplace-header">
        <h2>Integration Marketplace</h2>
        <p>Extend your platform's capabilities with these powerful integrations</p>
      </div>
      
      <div className="marketplace-filters">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input 
            type="text" 
            placeholder="Search integrations..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="filter-options">
          <div className="filter-group">
            <label>Category:</label>
            <select 
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
          
          <div className="filter-group">
            <label>Sort by:</label>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Recently Updated</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
          
          <div className="filter-checkbox">
            <input 
              type="checkbox" 
              id="installed-only" 
              checked={installedOnly}
              onChange={() => setInstalledOnly(!installedOnly)}
            />
            <label htmlFor="installed-only">Installed Only</label>
          </div>
        </div>
      </div>
      
      <div className="integrations-grid">
        {sortedIntegrations.length > 0 ? (
          sortedIntegrations.map(integration => (
            <div key={integration.id} className="integration-card">
              <div className="integration-logo">
                <img src={integration.logo} alt={`${integration.name} logo`} />
              </div>
              
              <div className="integration-content">
                <h3 className="integration-name">{integration.name}</h3>
                <p className="integration-description">{integration.description}</p>
                
                <div className="integration-meta">
                  <div className="integration-rating">
                    <FaStar className="star-icon" />
                    <span>{integration.rating.toFixed(1)}</span>
                    <span className="review-count">({integration.reviews})</span>
                  </div>
                  
                  <div className="integration-category">
                    {categories.find(c => c.id === integration.category)?.name || integration.category}
                  </div>
                </div>
                
                <div className="integration-stats">
                  <div className="stat-item">
                    <span className="stat-label">Installs:</span>
                    <span className="stat-value">{formatNumber(integration.installs)}</span>
                  </div>
                  
                  <div className="stat-item">
                    <span className="stat-label">Updated:</span>
                    <span className="stat-value">{formatDate(integration.lastUpdated)}</span>
                  </div>
                </div>
              </div>
              
              <div className="integration-actions">
                <button 
                  className="details-button"
                  onClick={() => openIntegrationDetails(integration)}
                >
                  View Details
                </button>
                
                <button 
                  className={`install-button ${integration.installed ? 'uninstall' : ''}`}
                  onClick={() => toggleInstallation(integration.id)}
                >
                  {integration.installed ? (
                    <>
                      <FaCheck /> Installed
                    </>
                  ) : (
                    <>
                      <FaDownload /> Install
                    </>
                  )}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <p>No integrations found matching your criteria</p>
          </div>
        )}
      </div>
      
      {showIntegrationDetails && selectedIntegration && (
        <div className="integration-details-modal">
          <div className="modal-overlay" onClick={closeIntegrationDetails}></div>
          
          <div className="modal-content">
            <div className="modal-header">
              <div className="integration-header-content">
                <div className="integration-logo large">
                  <img src={selectedIntegration.logo} alt={`${selectedIntegration.name} logo`} />
                </div>
                
                <div className="integration-header-info">
                  <h2>{selectedIntegration.name}</h2>
                  <p className="integration-developer">By {selectedIntegration.developer}</p>
                  
                  <div className="integration-meta">
                    <div className="integration-rating">
                      <FaStar className="star-icon" />
                      <span>{selectedIntegration.rating.toFixed(1)}</span>
                      <span className="review-count">({selectedIntegration.reviews} reviews)</span>
                    </div>
                    
                    <div className="integration-installs">
                      <FaDownload className="download-icon" />
                      <span>{formatNumber(selectedIntegration.installs)} installs</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <button className="close-button" onClick={closeIntegrationDetails}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="integration-details-content">
                <div className="integration-description-full">
                  <h3>Description</h3>
                  <p>{selectedIntegration.description}</p>
                </div>
                
                <div className="integration-details-grid">
                  <div className="details-column">
                    <div className="details-section">
                      <h3>Features</h3>
                      <ul className="features-list">
                        {selectedIntegration.features.map((feature, index) => (
                          <li key={index}>
                            <FaCheck className="check-icon" /> {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="details-section">
                      <h3>Requirements</h3>
                      <ul className="requirements-list">
                        {selectedIntegration.requirements.map((requirement, index) => (
                          <li key={index}>{requirement}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  
                  <div className="details-column">
                    <div className="details-section">
                      <h3>Information</h3>
                      <div className="info-grid">
                        <div className="info-item">
                          <span className="info-label">Version:</span>
                          <span className="info-value">{selectedIntegration.version}</span>
                        </div>
                        
                        <div className="info-item">
                          <span className="info-label">Last Updated:</span>
                          <span className="info-value">{formatDate(selectedIntegration.lastUpdated)}</span>
                        </div>
                        
                        <div className="info-item">
                          <span className="info-label">Category:</span>
                          <span className="info-value">
                            {categories.find(c => c.id === selectedIntegration.category)?.name || selectedIntegration.category}
                          </span>
                        </div>
                        
                        <div className="info-item">
                          <span className="info-label">Pricing:</span>
                          <span className="info-value">{selectedIntegration.pricing}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="details-section">
                      <h3>Resources</h3>
                      <div className="resource-links">
                        <a href={selectedIntegration.documentation} target="_blank" rel="noopener noreferrer" className="resource-link">
                          <FaCode /> Documentation
                        </a>
                        
                        <a href={selectedIntegration.supportUrl} target="_blank" rel="noopener noreferrer" className="resource-link">
                          <FaTools /> Support
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="screenshots-section">
                  <h3>Screenshots</h3>
                  <div className="screenshots-grid">
                    {selectedIntegration.screenshots.map((screenshot, index) => (
                      <div key={index} className="screenshot">
                        <img src={screenshot} alt={`${selectedIntegration.name} screenshot ${index + 1}`} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className={`install-button-large ${selectedIntegration.installed ? 'uninstall' : ''}`}
                onClick={() => toggleInstallation(selectedIntegration.id)}
              >
                {selectedIntegration.installed ? (
                  <>
                    <FaCheck /> Installed
                  </>
                ) : (
                  <>
                    <FaDownload /> Install
                  </>
                )}
              </button>
              
              {selectedIntegration.installed && (
                <button className="configure-button">
                  <FaTools /> Configure
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntegrationMarketplace;
