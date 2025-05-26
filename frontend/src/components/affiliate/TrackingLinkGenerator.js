import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './TrackingLinkGenerator.css';

/**
 * Component for generating and managing affiliate tracking links
 */
const TrackingLinkGenerator = () => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [links, setLinks] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLink, setNewLink] = useState({
    destinationUrl: '',
    campaign: '',
    description: ''
  });
  const [baseUrl, setBaseUrl] = useState('');
  const [affiliateCode, setAffiliateCode] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [selectedLinks, setSelectedLinks] = useState([]);
  const [bulkActionOpen, setBulkActionOpen] = useState(false);
  const [popularProducts, setPopularProducts] = useState([]);
  const [showQRCode, setShowQRCode] = useState(null);
  
  const generateLink = useCallback(() => {
    if (!newLink.destinationUrl) {
      alert(t('affiliate.destinationUrlRequired'));
      return;
    }
    
    // Create the full URL
    let destinationUrl = newLink.destinationUrl;
    
    // Ensure the destination URL starts with a forward slash if it's a relative path
    if (!destinationUrl.startsWith('http') && !destinationUrl.startsWith('/')) {
      destinationUrl = '/' + destinationUrl;
    }
    
    // If it's an absolute URL, use it as is, otherwise prepend the base URL
    const baseDestination = destinationUrl.startsWith('http') 
      ? destinationUrl 
      : `${baseUrl}${destinationUrl}`;
    
    // Add the affiliate code and campaign (if provided)
    let fullUrl = `${baseDestination}${baseDestination.includes('?') ? '&' : '?'}ref=${affiliateCode}`;
    
    if (newLink.campaign) {
      fullUrl += `&campaign=${newLink.campaign}`;
    }
    
    // Create a new link object
    const newLinkObj = {
      id: `link${Date.now()}`,
      destinationUrl: destinationUrl,
      fullUrl: fullUrl,
      campaign: newLink.campaign || '',
      description: newLink.description || '',
      clicks: 0,
      conversions: 0,
      revenue: 0,
      createdAt: new Date().toISOString(),
      lastClicked: null
    };
    
    // Add the new link to the links array
    setLinks(prevLinks => [newLinkObj, ...prevLinks]);
    
    // Reset the form
    setNewLink({
      destinationUrl: '',
      campaign: '',
      description: ''
    });
    
    // Hide the form
    setShowAddForm(false);
  }, [newLink, baseUrl, affiliateCode, t]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      // In a real application, this would be an API call to fetch tracking links
      // For now, we'll use mock data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock affiliate data
      setBaseUrl('https://courses.example.com');
      setAffiliateCode('AF123XYZ');
      
      // Mock tracking links
      const mockLinks = [
        {
          id: 'link1',
          destinationUrl: '/courses/javascript-masterclass',
          fullUrl: 'https://courses.example.com/courses/javascript-masterclass?ref=AF123XYZ',
          campaign: 'summer_promo',
          description: 'JavaScript Masterclass promotion',
          clicks: 145,
          conversions: 12,
          revenue: 1440,
          createdAt: '2025-04-15T10:30:00Z',
          lastClicked: '2025-05-09T14:22:00Z'
        },
        {
          id: 'link2',
          destinationUrl: '/courses/react-advanced',
          fullUrl: 'https://courses.example.com/courses/react-advanced?ref=AF123XYZ',
          campaign: 'blog_post',
          description: 'React Advanced course link for blog',
          clicks: 78,
          conversions: 5,
          revenue: 495,
          createdAt: '2025-04-20T15:45:00Z',
          lastClicked: '2025-05-08T09:15:00Z'
        },
        {
          id: 'link3',
          destinationUrl: '/bundles/frontend-developer',
          fullUrl: 'https://courses.example.com/bundles/frontend-developer?ref=AF123XYZ&campaign=youtube',
          campaign: 'youtube',
          description: 'Frontend Developer Bundle for YouTube channel',
          clicks: 210,
          conversions: 18,
          revenue: 2340,
          createdAt: '2025-04-10T08:20:00Z',
          lastClicked: '2025-05-10T11:30:00Z'
        },
        {
          id: 'link4',
          destinationUrl: '/',
          fullUrl: 'https://courses.example.com/?ref=AF123XYZ&campaign=newsletter',
          campaign: 'newsletter',
          description: 'Homepage link for monthly newsletter',
          clicks: 95,
          conversions: 7,
          revenue: 630,
          createdAt: '2025-04-25T12:10:00Z',
          lastClicked: '2025-05-07T16:45:00Z'
        },
        {
          id: 'link5',
          destinationUrl: '/courses/python-data-science',
          fullUrl: 'https://courses.example.com/courses/python-data-science?ref=AF123XYZ&campaign=social',
          campaign: 'social',
          description: 'Python Data Science course for social media',
          clicks: 120,
          conversions: 9,
          revenue: 1080,
          createdAt: '2025-04-18T09:50:00Z',
          lastClicked: '2025-05-09T10:20:00Z'
        }
      ];
      
      setLinks(mockLinks);
      
      // Mock popular products
      const mockPopularProducts = [
        { id: 'prod1', name: 'JavaScript Masterclass', url: '/courses/javascript-masterclass', conversionRate: '8.3%' },
        { id: 'prod2', name: 'React Advanced', url: '/courses/react-advanced', conversionRate: '6.4%' },
        { id: 'prod3', name: 'Python Data Science', url: '/courses/python-data-science', conversionRate: '7.5%' },
        { id: 'prod4', name: 'Frontend Developer Bundle', url: '/bundles/frontend-developer', conversionRate: '8.6%' },
        { id: 'prod5', name: 'UX Design Fundamentals', url: '/courses/ux-design-fundamentals', conversionRate: '5.9%' }
      ];
      
      setPopularProducts(mockPopularProducts);
    } catch (error) {
      console.error('Error fetching tracking links:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch tracking links and affiliate data
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  // Handle input change for new link form
  const handleInputChange = (field, value) => {
    setNewLink(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  // Copy link to clipboard
  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url).then(() => {
      alert(t('affiliate.linkCopied'));
    }).catch(err => {
      console.error('Error copying to clipboard:', err);
    });
  };
  
  // Handle link deletion
  const handleDeleteLink = (id) => {
    if (window.confirm(t('affiliate.confirmDeleteLink'))) {
      setLinks(prevLinks => prevLinks.filter(link => link.id !== id));
    }
  };
  
  // Handle bulk selection
  const handleSelectLink = (id) => {
    setSelectedLinks(prev => {
      if (prev.includes(id)) {
        return prev.filter(linkId => linkId !== id);
      } else {
        return [...prev, id];
      }
    });
  };
  
  // Handle select all
  const handleSelectAll = () => {
    if (selectedLinks.length === filteredLinks.length) {
      setSelectedLinks([]);
    } else {
      setSelectedLinks(filteredLinks.map(link => link.id));
    }
  };
  
  // Handle bulk delete
  const handleBulkDelete = () => {
    if (selectedLinks.length === 0) return;
    
    if (window.confirm(t('affiliate.confirmBulkDeleteLinks', { count: selectedLinks.length }))) {
      setLinks(prevLinks => prevLinks.filter(link => !selectedLinks.includes(link.id)));
      setSelectedLinks([]);
      setBulkActionOpen(false);
    }
  };
  
  // Handle sort
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('desc');
    }
  };
  
  // Filter links based on search term
  const filteredLinks = links.filter(link => {
    const searchLower = searchTerm.toLowerCase();
    return (
      link.destinationUrl.toLowerCase().includes(searchLower) ||
      link.campaign.toLowerCase().includes(searchLower) ||
      link.description.toLowerCase().includes(searchLower)
    );
  });
  
  // Sort links
  const sortedLinks = [...filteredLinks].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'destinationUrl':
        comparison = a.destinationUrl.localeCompare(b.destinationUrl);
        break;
      case 'campaign':
        comparison = a.campaign.localeCompare(b.campaign);
        break;
      case 'clicks':
        comparison = a.clicks - b.clicks;
        break;
      case 'conversions':
        comparison = a.conversions - b.conversions;
        break;
      case 'revenue':
        comparison = a.revenue - b.revenue;
        break;
      case 'createdAt':
      default:
        comparison = new Date(a.createdAt) - new Date(b.createdAt);
        break;
    }
    
    return sortDirection === 'asc' ? comparison : -comparison;
  });
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };
  
  // Generate QR code URL (in a real app, you'd use a QR code library)
  const getQRCodeUrl = (url) => {
    // This is a mock function - in a real app, you'd generate a QR code
    // For now, we'll use a placeholder service
    return `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(url)}`;
  };
  
  // Render loading state
  if (isLoading) {
    return (
      <div className="tracking-link-generator loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <span>{t('common.loading')}</span>
        </div>
      </div>
    );
  }
  
  return (
    <div className="tracking-link-generator">
      <div className="generator-header">
        <h1>{t('affiliate.trackingLinkGenerator')}</h1>
        <button 
          className="btn btn-primary add-link-btn"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          <i className="fas fa-plus"></i>
          {t('affiliate.createNewLink')}
        </button>
      </div>
      
      {showAddForm && (
        <div className="link-form">
          <h2>{t('affiliate.createTrackingLink')}</h2>
          
          <div className="form-group">
            <label htmlFor="destinationUrl">{t('affiliate.destinationUrl')} *</label>
            <div className="input-with-prefix">
              <span className="input-prefix">{baseUrl}</span>
              <input 
                type="text" 
                id="destinationUrl"
                value={newLink.destinationUrl}
                onChange={(e) => handleInputChange('destinationUrl', e.target.value)}
                placeholder="/courses/course-name"
              />
            </div>
            <div className="form-help">
              {t('affiliate.destinationUrlHelp')}
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="campaign">{t('affiliate.campaignName')}</label>
            <input 
              type="text" 
              id="campaign"
              value={newLink.campaign}
              onChange={(e) => handleInputChange('campaign', e.target.value)}
              placeholder={t('affiliate.campaignPlaceholder')}
            />
            <div className="form-help">
              {t('affiliate.campaignHelp')}
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="description">{t('affiliate.linkDescription')}</label>
            <input 
              type="text" 
              id="description"
              value={newLink.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder={t('affiliate.descriptionPlaceholder')}
            />
            <div className="form-help">
              {t('affiliate.descriptionHelp')}
            </div>
          </div>
          
          <div className="form-actions">
            <button 
              className="btn btn-secondary"
              onClick={() => setShowAddForm(false)}
            >
              {t('common.cancel')}
            </button>
            <button 
              className="btn btn-primary"
              onClick={generateLink}
            >
              {t('affiliate.generateLink')}
            </button>
          </div>
          
          <div className="popular-products">
            <h3>{t('affiliate.popularProducts')}</h3>
            <p>{t('affiliate.popularProductsHelp')}</p>
            
            <div className="products-list">
              {popularProducts.map(product => (
                <div 
                  key={product.id} 
                  className="product-item"
                  onClick={() => {
                    setNewLink(prev => ({
                      ...prev,
                      destinationUrl: product.url
                    }));
                  }}
                >
                  <div className="product-name">{product.name}</div>
                  <div className="product-url">{product.url}</div>
                  <div className="product-conversion">
                    {t('affiliate.conversionRate')}: {product.conversionRate}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      <div className="links-management">
        <div className="management-header">
          <div className="search-box">
            <i className="fas fa-search search-icon"></i>
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('affiliate.searchLinks')}
            />
            {searchTerm && (
              <button 
                className="clear-search"
                onClick={() => setSearchTerm('')}
              >
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
          
          {selectedLinks.length > 0 && (
            <div className="bulk-actions">
              <button 
                className="btn btn-sm btn-secondary bulk-action-toggle"
                onClick={() => setBulkActionOpen(!bulkActionOpen)}
              >
                {t('affiliate.bulkActions')} ({selectedLinks.length})
                <i className={`fas fa-chevron-${bulkActionOpen ? 'up' : 'down'}`}></i>
              </button>
              
              {bulkActionOpen && (
                <div className="bulk-action-dropdown">
                  <button 
                    className="bulk-action-item text-danger"
                    onClick={handleBulkDelete}
                  >
                    <i className="fas fa-trash"></i>
                    {t('affiliate.deleteSelected')}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        
        {filteredLinks.length === 0 ? (
          <div className="no-links">
            <i className="fas fa-link no-links-icon"></i>
            <h3>{t('affiliate.noLinksFound')}</h3>
            <p>{t('affiliate.noLinksDescription')}</p>
            <button 
              className="btn btn-primary"
              onClick={() => {
                setShowAddForm(true);
                setSearchTerm('');
              }}
            >
              {t('affiliate.createFirstLink')}
            </button>
          </div>
        ) : (
          <div className="links-table-container">
            <table className="links-table">
              <thead>
                <tr>
                  <th className="checkbox-cell">
                    <input 
                      type="checkbox"
                      checked={selectedLinks.length === filteredLinks.length && filteredLinks.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th 
                    className={`sortable ${sortBy === 'destinationUrl' ? 'sorted' : ''}`}
                    onClick={() => handleSort('destinationUrl')}
                  >
                    {t('affiliate.destination')}
                    {sortBy === 'destinationUrl' && (
                      <i className={`fas fa-sort-${sortDirection === 'asc' ? 'up' : 'down'}`}></i>
                    )}
                  </th>
                  <th 
                    className={`sortable ${sortBy === 'campaign' ? 'sorted' : ''}`}
                    onClick={() => handleSort('campaign')}
                  >
                    {t('affiliate.campaign')}
                    {sortBy === 'campaign' && (
                      <i className={`fas fa-sort-${sortDirection === 'asc' ? 'up' : 'down'}`}></i>
                    )}
                  </th>
                  <th 
                    className={`sortable ${sortBy === 'clicks' ? 'sorted' : ''}`}
                    onClick={() => handleSort('clicks')}
                  >
                    {t('affiliate.clicks')}
                    {sortBy === 'clicks' && (
                      <i className={`fas fa-sort-${sortDirection === 'asc' ? 'up' : 'down'}`}></i>
                    )}
                  </th>
                  <th 
                    className={`sortable ${sortBy === 'conversions' ? 'sorted' : ''}`}
                    onClick={() => handleSort('conversions')}
                  >
                    {t('affiliate.conversions')}
                    {sortBy === 'conversions' && (
                      <i className={`fas fa-sort-${sortDirection === 'asc' ? 'up' : 'down'}`}></i>
                    )}
                  </th>
                  <th 
                    className={`sortable ${sortBy === 'revenue' ? 'sorted' : ''}`}
                    onClick={() => handleSort('revenue')}
                  >
                    {t('affiliate.revenue')}
                    {sortBy === 'revenue' && (
                      <i className={`fas fa-sort-${sortDirection === 'asc' ? 'up' : 'down'}`}></i>
                    )}
                  </th>
                  <th 
                    className={`sortable ${sortBy === 'createdAt' ? 'sorted' : ''}`}
                    onClick={() => handleSort('createdAt')}
                  >
                    {t('affiliate.created')}
                    {sortBy === 'createdAt' && (
                      <i className={`fas fa-sort-${sortDirection === 'asc' ? 'up' : 'down'}`}></i>
                    )}
                  </th>
                  <th>{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {sortedLinks.map(link => (
                  <tr key={link.id}>
                    <td className="checkbox-cell">
                      <input 
                        type="checkbox"
                        checked={selectedLinks.includes(link.id)}
                        onChange={() => handleSelectLink(link.id)}
                      />
                    </td>
                    <td className="destination-cell">
                      <div className="destination-url" title={link.destinationUrl}>
                        {link.destinationUrl}
                      </div>
                      {link.description && (
                        <div className="link-description">
                          {link.description}
                        </div>
                      )}
                    </td>
                    <td>{link.campaign || '-'}</td>
                    <td>{link.clicks}</td>
                    <td>{link.conversions}</td>
                    <td>${link.revenue}</td>
                    <td>{formatDate(link.createdAt)}</td>
                    <td className="actions-cell">
                      <button 
                        className="action-btn"
                        onClick={() => copyToClipboard(link.fullUrl)}
                        title={t('affiliate.copyLink')}
                      >
                        <i className="fas fa-copy"></i>
                      </button>
                      <button 
                        className="action-btn"
                        onClick={() => setShowQRCode(link.id)}
                        title={t('affiliate.showQRCode')}
                      >
                        <i className="fas fa-qrcode"></i>
                      </button>
                      <button 
                        className="action-btn text-danger"
                        onClick={() => handleDeleteLink(link.id)}
                        title={t('common.delete')}
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      {showQRCode && (
        <div className="qr-code-modal">
          <div className="qr-code-content">
            <button 
              className="close-modal"
              onClick={() => setShowQRCode(null)}
            >
              <i className="fas fa-times"></i>
            </button>
            
            <h2>{t('affiliate.qrCodeForLink')}</h2>
            
            {(() => {
              const link = links.find(l => l.id === showQRCode);
              if (!link) return null;
              
              return (
                <>
                  <div className="qr-code-image">
                    <img 
                      src={getQRCodeUrl(link.fullUrl)} 
                      alt="QR Code" 
                    />
                  </div>
                  
                  <div className="qr-code-url">
                    {link.fullUrl}
                  </div>
                  
                  <div className="qr-code-actions">
                    <button 
                      className="btn btn-primary"
                      onClick={() => {
                        // In a real app, you'd implement download functionality
                        // For now, just open the image in a new tab
                        window.open(getQRCodeUrl(link.fullUrl), '_blank');
                      }}
                    >
                      <i className="fas fa-download"></i>
                      {t('affiliate.downloadQRCode')}
                    </button>
                    
                    <button 
                      className="btn btn-secondary"
                      onClick={() => copyToClipboard(link.fullUrl)}
                    >
                      <i className="fas fa-copy"></i>
                      {t('affiliate.copyLink')}
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackingLinkGenerator;
