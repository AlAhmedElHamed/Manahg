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
    // Mocconst mockCategories = mockData.IntegrationMarketplace_mockCategories;: 'support',const mockIntegrations = mockData.IntegrationMarketplace_mockIntegrations; 'https://help.salesforce.com'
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
